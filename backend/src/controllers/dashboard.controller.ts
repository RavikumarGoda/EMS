import { Response } from 'express';
import { prisma } from '../config/database';
import { AuthRequest } from '../middleware/auth';

export const getDashboardStats = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const [total, active, inactive, departments] = await Promise.all([
      prisma.employee.count({ where: { isDeleted: false } }),
      prisma.employee.count({ where: { isDeleted: false, status: 'ACTIVE' } }),
      prisma.employee.count({ where: { isDeleted: false, status: 'INACTIVE' } }),
      prisma.employee.groupBy({
        by: ['department'],
        where: { isDeleted: false },
        _count: { department: true },
      }),
    ]);

    const departmentCount = departments.length;

    res.status(200).json({
      success: true,
      data: {
        totalEmployees: total,
        activeEmployees: active,
        inactiveEmployees: inactive,
        departmentCount,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const getDepartmentDistribution = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const distribution = await prisma.employee.groupBy({
      by: ['department'],
      where: { isDeleted: false },
      _count: { department: true },
    });

    const data = distribution.map((d) => ({
      department: d.department,
      count: d._count.department,
    }));

    res.status(200).json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const getMonthlyJoiners = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const employees = await prisma.employee.findMany({
      where: { isDeleted: false },
      select: { joiningDate: true },
      orderBy: { joiningDate: 'asc' },
    });

    const monthlyData: Record<string, number> = {};
    employees.forEach((emp) => {
      const key = `${emp.joiningDate.getFullYear()}-${String(emp.joiningDate.getMonth() + 1).padStart(2, '0')}`;
      monthlyData[key] = (monthlyData[key] || 0) + 1;
    });

    const data = Object.entries(monthlyData).map(([month, count]) => ({ month, count }));
    res.status(200).json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const getRoleDistribution = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const distribution = await prisma.employee.groupBy({
      by: ['role'],
      where: { isDeleted: false },
      _count: { role: true },
    });

    const data = distribution.map((d) => ({
      role: d.role,
      count: d._count.role,
    }));

    res.status(200).json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
