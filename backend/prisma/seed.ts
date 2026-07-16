import { PrismaClient, Department, Role, Status } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import bcrypt from 'bcryptjs';
import 'dotenv/config';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter } as any);


const hash = (pwd: string) => bcrypt.hash(pwd, 10);

async function main() {
  console.log('🌱 Starting seed...');

  // Clean up
  await prisma.refreshToken.deleteMany();
  await prisma.employee.deleteMany();

  const password = await hash('EMS@123');

  // ─── Super Admin ─────────────────────────────────────
  const superAdmin = await prisma.employee.create({
    data: {
      employeeId: 'EMP-0001',
      name: 'Ravi Kumar',
      email: 'admin@ems.com',
      phone: '+91-9876543210',
      password,
      department: Department.Engineering,
      designation: 'CTO',
      salary: 250000,
      joiningDate: new Date('2020-01-15'),
      status: Status.ACTIVE,
      role: Role.SUPER_ADMIN,
    },
  });

  // ─── HR Manager ─────────────────────────────────────
  const hrManager = await prisma.employee.create({
    data: {
      employeeId: 'EMP-0002',
      name: 'Priya Sharma',
      email: 'hr@ems.com',
      phone: '+91-9876543211',
      password,
      department: Department.HR,
      designation: 'HR Manager',
      salary: 120000,
      joiningDate: new Date('2020-03-10'),
      status: Status.ACTIVE,
      role: Role.HR_MANAGER,
      managerId: superAdmin.id,
    },
  });

  // ─── Engineering Team ───────────────────────────────
  const engManager = await prisma.employee.create({
    data: {
      employeeId: 'EMP-0003',
      name: 'Arjun Mehta',
      email: 'arjun@ems.com',
      phone: '+91-9876543212',
      password,
      department: Department.Engineering,
      designation: 'Engineering Manager',
      salary: 180000,
      joiningDate: new Date('2020-06-01'),
      status: Status.ACTIVE,
      role: Role.EMPLOYEE,
      managerId: superAdmin.id,
    },
  });

  const employees = [
    { name: 'Neha Gupta', email: 'neha@ems.com', department: Department.Engineering, designation: 'Senior Software Engineer', salary: 140000, joining: '2021-01-15', managerId: engManager.id },
    { name: 'Kiran Patel', email: 'kiran@ems.com', department: Department.Engineering, designation: 'Software Engineer', salary: 95000, joining: '2021-07-20', managerId: engManager.id },
    { name: 'Rohit Singh', email: 'rohit@ems.com', department: Department.Engineering, designation: 'Backend Developer', salary: 105000, joining: '2022-02-10', managerId: engManager.id },
    { name: 'Ananya Das', email: 'ananya@ems.com', department: Department.Engineering, designation: 'Frontend Developer', salary: 98000, joining: '2022-05-15', managerId: engManager.id },
    { name: 'Vikram Nair', email: 'vikram@ems.com', department: Department.Engineering, designation: 'DevOps Engineer', salary: 125000, joining: '2021-11-01', managerId: engManager.id },

    // Product
    { name: 'Sneha Joshi', email: 'sneha@ems.com', department: Department.Product, designation: 'Product Manager', salary: 155000, joining: '2020-09-01', managerId: superAdmin.id },
    { name: 'Abhishek Kumar', email: 'abhishek@ems.com', department: Department.Product, designation: 'Product Analyst', salary: 85000, joining: '2022-01-10', managerId: null },
    { name: 'Pooja Reddy', email: 'pooja@ems.com', department: Department.Product, designation: 'UX Researcher', salary: 90000, joining: '2022-08-20', managerId: null },

    // Design
    { name: 'Raj Malhotra', email: 'raj@ems.com', department: Department.Design, designation: 'Lead Designer', salary: 135000, joining: '2021-03-15', managerId: superAdmin.id },
    { name: 'Kavitha Iyer', email: 'kavitha@ems.com', department: Department.Design, designation: 'UI Designer', salary: 88000, joining: '2022-06-01', managerId: null },

    // Finance
    { name: 'Sanjay Verma', email: 'sanjay@ems.com', department: Department.Finance, designation: 'Finance Manager', salary: 145000, joining: '2020-11-15', managerId: superAdmin.id },
    { name: 'Deepika Pillai', email: 'deepika@ems.com', department: Department.Finance, designation: 'Financial Analyst', salary: 78000, joining: '2022-04-10', managerId: null },

    // Marketing
    { name: 'Arun Bose', email: 'arun@ems.com', department: Department.Marketing, designation: 'Marketing Manager', salary: 130000, joining: '2021-02-01', managerId: superAdmin.id },
    { name: 'Meera Kulkarni', email: 'meera@ems.com', department: Department.Marketing, designation: 'Digital Marketing Specialist', salary: 75000, joining: '2022-09-15', managerId: null },
    { name: 'Suresh Rao', email: 'suresh@ems.com', department: Department.Marketing, designation: 'Content Strategist', salary: 72000, joining: '2023-01-10', managerId: null },

    // Sales
    { name: 'Divya Menon', email: 'divya@ems.com', department: Department.Sales, designation: 'Sales Manager', salary: 140000, joining: '2020-08-01', managerId: superAdmin.id },
    { name: 'Rahul Chauhan', email: 'rahul@ems.com', department: Department.Sales, designation: 'Sales Executive', salary: 65000, joining: '2022-03-20', managerId: null },
    { name: 'Swati Pandey', email: 'swati@ems.com', department: Department.Sales, designation: 'Business Development Rep', salary: 70000, joining: '2023-02-15', managerId: null },

    // Operations
    { name: 'Manoj Tiwari', email: 'manoj@ems.com', department: Department.Operations, designation: 'Operations Manager', salary: 135000, joining: '2021-04-01', managerId: superAdmin.id },
    { name: 'Rekha Shetty', email: 'rekha@ems.com', department: Department.Operations, designation: 'Operations Analyst', salary: 70000, joining: '2022-10-01', managerId: null },

    // HR Team
    { name: 'Akash Tomar', email: 'akash@ems.com', department: Department.HR, designation: 'HR Executive', salary: 60000, joining: '2022-07-15', managerId: hrManager.id, status: Status.INACTIVE },
    { name: 'Sunita Bhatt', email: 'sunita@ems.com', department: Department.HR, designation: 'Talent Acquisition Specialist', salary: 72000, joining: '2023-01-20', managerId: hrManager.id },
  ];

  let counter = 4;
  const createdIds: Record<string, string> = {
    sneha: '',
    raj: '',
    sanjay: '',
    arun: '',
    divya: '',
    manoj: '',
  };

  for (const emp of employees) {
    const created = await prisma.employee.create({
      data: {
        employeeId: `EMP-${String(counter).padStart(4, '0')}`,
        name: emp.name,
        email: emp.email,
        phone: `+91-98765${String(43210 + counter).slice(-5)}`,
        password,
        department: emp.department,
        designation: emp.designation,
        salary: emp.salary,
        joiningDate: new Date(emp.joining),
        status: (emp as any).status || Status.ACTIVE,
        role: Role.EMPLOYEE,
        managerId: emp.managerId,
      },
    });
    counter++;

    // Map manager IDs for the second pass
    const key = emp.name.split(' ')[0].toLowerCase();
    if (createdIds[key] !== undefined) createdIds[key] = created.id;
  }

  // Second pass — assign managers to those left null (assign to their dept head)
  const snehaId = (await prisma.employee.findUnique({ where: { email: 'sneha@ems.com' } }))?.id;
  const rajId = (await prisma.employee.findUnique({ where: { email: 'raj@ems.com' } }))?.id;
  const sanjayId = (await prisma.employee.findUnique({ where: { email: 'sanjay@ems.com' } }))?.id;
  const arunId = (await prisma.employee.findUnique({ where: { email: 'arun@ems.com' } }))?.id;
  const divyaId = (await prisma.employee.findUnique({ where: { email: 'divya@ems.com' } }))?.id;
  const manojId = (await prisma.employee.findUnique({ where: { email: 'manoj@ems.com' } }))?.id;

  const managerMap: Record<string, string | undefined> = {
    'abhishek@ems.com': snehaId,
    'pooja@ems.com': snehaId,
    'kavitha@ems.com': rajId,
    'deepika@ems.com': sanjayId,
    'meera@ems.com': arunId,
    'suresh@ems.com': arunId,
    'rahul@ems.com': divyaId,
    'swati@ems.com': divyaId,
    'rekha@ems.com': manojId,
  };

  for (const [email, managerId] of Object.entries(managerMap)) {
    if (managerId) {
      await prisma.employee.update({ where: { email }, data: { managerId } });
    }
  }

  console.log('✅ Seed complete!');
  console.log('');
  console.log('📋 Login credentials:');
  console.log('  Super Admin → admin@ems.com  / EMS@123');
  console.log('  HR Manager  → hr@ems.com     / EMS@123');
  console.log('  Employee    → neha@ems.com   / EMS@123');
  console.log(`  Total employees: ${counter - 1}`);
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
