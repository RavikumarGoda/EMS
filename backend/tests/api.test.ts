import request from 'supertest';
import app from '../src/index';
import { prisma } from '../src/config/database';

jest.setTimeout(60000);

// Use a test employee pre-created by seed
const ADMIN_EMAIL = 'admin@wmp.com';
const ADMIN_PASSWORD = 'WMP@123';

let accessToken = '';

describe('Auth API', () => {
  test('POST /api/auth/login - success with valid credentials', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('accessToken');
    expect(res.body.data.employee.role).toBe('SUPER_ADMIN');

    accessToken = res.body.data.accessToken;
  });

  test('POST /api/auth/login - fail with wrong password', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: ADMIN_EMAIL, password: 'wrongpassword' });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  test('POST /api/auth/login - fail with missing fields', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: ADMIN_EMAIL });

    expect(res.status).toBe(400);
  });

  test('GET /api/auth/me - returns current user', async () => {
    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD });

    const token = loginRes.body.data.accessToken;

    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.email).toBe(ADMIN_EMAIL);
  });

  test('GET /api/auth/me - fail without token', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });
});

describe('Employee API', () => {
  let token = '';

  beforeAll(async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD });
    token = res.body.data.accessToken;
  });

  test('GET /api/employees - returns paginated list', async () => {
    const res = await request(app)
      .get('/api/employees')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.pagination).toHaveProperty('total');
  });

  test('GET /api/employees - filters by department', async () => {
    const res = await request(app)
      .get('/api/employees?department=Engineering')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    res.body.data.forEach((emp: any) => {
      expect(emp.department).toBe('Engineering');
    });
  });

  test('GET /api/employees - filters by status', async () => {
    const res = await request(app)
      .get('/api/employees?status=ACTIVE')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    res.body.data.forEach((emp: any) => {
      expect(emp.status).toBe('ACTIVE');
    });
  });

  test('GET /api/employees - unauthorized without token', async () => {
    const res = await request(app).get('/api/employees');
    expect(res.status).toBe(401);
  });

  test('GET /api/dashboard/stats - returns correct stat structure', async () => {
    const res = await request(app)
      .get('/api/dashboard/stats')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveProperty('totalEmployees');
    expect(res.body.data).toHaveProperty('activeEmployees');
    expect(res.body.data).toHaveProperty('inactiveEmployees');
    expect(res.body.data).toHaveProperty('departmentCount');
    expect(res.body.data.totalEmployees).toBeGreaterThan(0);
  });

  test('GET /api/organization/tree - returns tree structure', async () => {
    const res = await request(app)
      .get('/api/organization/tree')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
    if (res.body.data.length > 0) {
      const root = res.body.data[0];
      expect(root).toHaveProperty('children');
      expect(root).toHaveProperty('name');
    }
  });
});

describe('RBAC Tests', () => {
  let hrToken = '';
  let employeeToken = '';

  beforeAll(async () => {
    const hrRes = await request(app).post('/api/auth/login').send({ email: 'hr@wmp.com', password: 'WMP@123' });
    hrToken = hrRes.body.data?.accessToken || '';

    const empRes = await request(app).post('/api/auth/login').send({ email: 'neha@wmp.com', password: 'WMP@123' });
    employeeToken = empRes.body.data?.accessToken || '';
  });

  test('Employee cannot access employee list', async () => {
    const res = await request(app)
      .get('/api/employees')
      .set('Authorization', `Bearer ${employeeToken}`);

    // Employee sees only themselves — still 200 but limited
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBeLessThanOrEqual(1);
  });

  test('HR cannot delete an employee', async () => {
    const allRes = await request(app)
      .get('/api/employees')
      .set('Authorization', `Bearer ${hrToken}`);

    if (allRes.body.data.length > 0) {
      const empId = allRes.body.data[0].id;
      const delRes = await request(app)
        .delete(`/api/employees/${empId}`)
        .set('Authorization', `Bearer ${hrToken}`);

      expect(delRes.status).toBe(403);
    }
  });

  test('Prevent circular reporting', async () => {
    const adminLogin = await request(app).post('/api/auth/login').send({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD });
    const adminToken = adminLogin.body.data.accessToken;

    const allRes = await request(app).get('/api/employees?limit=5').set('Authorization', `Bearer ${adminToken}`);
    const employees = allRes.body.data;

    if (employees.length >= 2) {
      const empA = employees[0];
      const empB = employees[1];

      // Set A's manager to B
      await request(app).patch(`/api/employees/${empA.id}/manager`).set('Authorization', `Bearer ${adminToken}`).send({ managerId: empB.id });

      // Try to set B's manager to A — should fail
      const circRes = await request(app).patch(`/api/employees/${empB.id}/manager`).set('Authorization', `Bearer ${adminToken}`).send({ managerId: empA.id });

      // Reset
      await request(app).patch(`/api/employees/${empA.id}/manager`).set('Authorization', `Bearer ${adminToken}`).send({ managerId: null });

      expect(circRes.status).toBe(400);
      expect(circRes.body.message).toContain('Circular');
    }
  });
});

afterAll(async () => {
  await prisma.$disconnect();
});
