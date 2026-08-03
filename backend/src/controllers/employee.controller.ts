import { Response } from 'express';
import bcrypt from 'bcryptjs';
import { Prisma, Role, Status, Department } from '@prisma/client';
import { prisma } from '../config/database';
import { AuthRequest } from '../middleware/auth';

const generateEmployeeId = async (): Promise<string> => {
  const count = await prisma.employee.count();
  return `EMP-${String(count + 1).padStart(4, '0')}`;
};

// Build where clause for filtering — all query values are coerced to string
const buildWhereClause = (query: Record<string, string>, userId: string, userRole: string): Prisma.EmployeeWhereInput => {
  const { search, department, role, status } = query;
  const where: Prisma.EmployeeWhereInput = { isDeleted: false };

  if (userRole === 'EMPLOYEE') {
    where.id = userId;
  }

  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { email: { contains: search, mode: 'insensitive' } },
      { employeeId: { contains: search, mode: 'insensitive' } },
    ];
  }

  if (department && Object.values(Department).includes(department as Department)) {
    where.department = department as Department;
  }

  if (role && Object.values(Role).includes(role as Role)) {
    where.role = role as Role;
  }

  if (status && Object.values(Status).includes(status as Status)) {
    where.status = status as Status;
  }

  return where;
};

// Helper to safely get a string param from req.params or req.query
const getStr = (val: string | string[] | undefined): string =>
  Array.isArray(val) ? val[0] : (val ?? '');

export const getAllEmployees = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const rawQuery = req.query as Record<string, string | string[]>;
    const sortBy = getStr(rawQuery.sortBy) || 'createdAt';
    const order = getStr(rawQuery.order) || 'desc';
    const page = getStr(rawQuery.page) || '1';
    const limit = getStr(rawQuery.limit) || '10';

    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit)));
    const skip = (pageNum - 1) * limitNum;

    const validSortFields = ['name', 'joiningDate', 'createdAt', 'salary', 'department'];
    const sortField = validSortFields.includes(sortBy) ? sortBy : 'createdAt';
    const sortOrder = order === 'asc' ? 'asc' : 'desc';

    // Normalise query values to single strings
    const normalisedQuery: Record<string, string> = {};
    for (const [k, v] of Object.entries(rawQuery)) {
      normalisedQuery[k] = getStr(v);
    }

    const where = buildWhereClause(normalisedQuery, req.user!.id, req.user!.role);

    const [employees, total] = await Promise.all([
      prisma.employee.findMany({
        where,
        skip,
        take: limitNum,
        orderBy: { [sortField]: sortOrder },
        select: {
          id: true, employeeId: true, name: true, email: true, phone: true,
          department: true, designation: true, salary: true, joiningDate: true,
          status: true, role: true, managerId: true, profileImage: true,
          manager: { select: { id: true, name: true, designation: true } },
          createdAt: true,
        },
      }),
      prisma.employee.count({ where }),
    ]);

    res.status(200).json({
      success: true,
      data: employees,
      pagination: { page: pageNum, limit: limitNum, total, totalPages: Math.ceil(total / limitNum) },
    });
  } catch (error) {
    console.error('Get all employees error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const getEmployee = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const id = getStr(req.params.id);

    if (req.user!.role === 'EMPLOYEE' && req.user!.id !== id) {
      res.status(403).json({ success: false, message: 'Access denied' });
      return;
    }

    const employee = await prisma.employee.findFirst({
      where: { id, isDeleted: false },
      select: {
        id: true, employeeId: true, name: true, email: true, phone: true,
        department: true, designation: true, salary: true, joiningDate: true,
        status: true, role: true, managerId: true, profileImage: true,
        manager: { select: { id: true, name: true, designation: true, department: true } },
        reportees: {
          where: { isDeleted: false },
          select: { id: true, name: true, designation: true, department: true, status: true },
        },
        createdAt: true, updatedAt: true,
      },
    });

    if (!employee) {
      res.status(404).json({ success: false, message: 'Employee not found' });
      return;
    }

    res.status(200).json({ success: true, data: employee });
  } catch {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const createEmployee = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, email, phone, password, department, designation, salary, joiningDate, status, role, managerId, profileImage } = req.body as Record<string, string>;

    if (req.user!.role === 'HR_MANAGER' && role === 'SUPER_ADMIN') {
      res.status(403).json({ success: false, message: 'HR cannot create Super Admin' });
      return;
    }

    const existing = await prisma.employee.findUnique({ where: { email } });
    if (existing) {
      res.status(409).json({ success: false, message: 'Email already exists' });
      return;
    }

    const hashedPassword = await bcrypt.hash(password || 'WMP@123', 10);
    const employeeId = await generateEmployeeId();

    const employee = await prisma.employee.create({
      data: {
        employeeId, name, email,
        phone: phone || null,
        password: hashedPassword,
        department: department as Department,
        designation,
        salary: parseFloat(salary),
        joiningDate: new Date(joiningDate),
        status: (status as Status) || Status.ACTIVE,
        role: (role as Role) || Role.EMPLOYEE,
        managerId: managerId || null,
        profileImage: profileImage || null,
      },
      select: {
        id: true, employeeId: true, name: true, email: true, phone: true,
        department: true, designation: true, salary: true, joiningDate: true,
        status: true, role: true, managerId: true, profileImage: true, createdAt: true,
      },
    });

    res.status(201).json({ success: true, message: 'Employee created', data: employee });
  } catch (error) {
    console.error('Create employee error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const updateEmployee = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const id = getStr(req.params.id);
    const userRole = req.user!.role;
    const userId = req.user!.id;

    const existing = await prisma.employee.findFirst({ where: { id, isDeleted: false } });
    if (!existing) {
      res.status(404).json({ success: false, message: 'Employee not found' });
      return;
    }

    if (userRole === 'EMPLOYEE') {
      if (userId !== id) {
        res.status(403).json({ success: false, message: 'Access denied' });
        return;
      }
      const { name, phone, profileImage } = req.body as Record<string, string>;
      const updated = await prisma.employee.update({
        where: { id },
        data: { name, phone, ...(profileImage !== undefined && { profileImage }) },
        select: { id: true, name: true, phone: true, email: true, profileImage: true },
      });
      res.status(200).json({ success: true, data: updated });
      return;
    }

    if (userRole === 'HR_MANAGER') {
      if (req.body.role === 'SUPER_ADMIN' || existing.role === 'SUPER_ADMIN') {
        res.status(403).json({ success: false, message: 'HR cannot modify Super Admin' });
        return;
      }
    }

    const { name, email, phone, department, designation, salary, joiningDate, status, role, managerId, profileImage } = req.body as Record<string, string | undefined>;

    const updated = await prisma.employee.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(email && { email }),
        ...(phone !== undefined && { phone }),
        ...(department && { department: department as Department }),
        ...(designation && { designation }),
        ...(salary && { salary: parseFloat(salary) }),
        ...(joiningDate && { joiningDate: new Date(joiningDate) }),
        ...(status && { status: status as Status }),
        ...(role && { role: role as Role }),
        ...(managerId !== undefined && { managerId: managerId || null }),
        ...(profileImage !== undefined && { profileImage: profileImage || null }),
      },
      select: {
        id: true, employeeId: true, name: true, email: true, phone: true,
        department: true, designation: true, salary: true, joiningDate: true,
        status: true, role: true, managerId: true, profileImage: true, updatedAt: true,
      },
    });

    res.status(200).json({ success: true, message: 'Employee updated', data: updated });
  } catch (error) {
    console.error('Update error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const deleteEmployee = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const id = getStr(req.params.id);

    const employee = await prisma.employee.findFirst({ where: { id, isDeleted: false } });
    if (!employee) {
      res.status(404).json({ success: false, message: 'Employee not found' });
      return;
    }

    if (employee.id === req.user!.id) {
      res.status(400).json({ success: false, message: 'Cannot delete your own account' });
      return;
    }

    await prisma.employee.update({ where: { id }, data: { isDeleted: true, managerId: null } });
    res.status(200).json({ success: true, message: 'Employee deleted successfully' });
  } catch {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const getReportees = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const id = getStr(req.params.id);
    const reportees = await prisma.employee.findMany({
      where: { managerId: id, isDeleted: false },
      select: { id: true, employeeId: true, name: true, email: true, department: true, designation: true, status: true, role: true },
    });
    res.status(200).json({ success: true, data: reportees });
  } catch {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const wouldCreateCycle = async (employeeId: string, newManagerId: string): Promise<boolean> => {
  let currentId: string | null = newManagerId;
  const visited = new Set<string>();

  while (currentId) {
    if (visited.has(currentId)) return true;
    if (currentId === employeeId) return true;
    visited.add(currentId);

    const emp: { managerId: string | null } | null = await prisma.employee.findUnique({
      where: { id: currentId },
      select: { managerId: true },
    });
    currentId = emp?.managerId ?? null;
  }
  return false;
};

export const assignManager = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const id = getStr(req.params.id);
    const { managerId } = req.body as { managerId?: string };

    const employee = await prisma.employee.findFirst({ where: { id, isDeleted: false } });
    if (!employee) {
      res.status(404).json({ success: false, message: 'Employee not found' });
      return;
    }

    if (managerId) {
      if (managerId === id) {
        res.status(400).json({ success: false, message: 'Employee cannot be their own manager' });
        return;
      }

      const manager = await prisma.employee.findFirst({ where: { id: managerId, isDeleted: false } });
      if (!manager) {
        res.status(404).json({ success: false, message: 'Manager not found' });
        return;
      }

      const isCyclic = await wouldCreateCycle(id, managerId);
      if (isCyclic) {
        res.status(400).json({ success: false, message: 'Circular reporting chain detected' });
        return;
      }
    }

    const updated = await prisma.employee.update({
      where: { id },
      data: { managerId: managerId || null },
      select: { id: true, name: true, managerId: true },
    });

    res.status(200).json({ success: true, message: 'Manager assigned', data: updated });
  } catch {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
