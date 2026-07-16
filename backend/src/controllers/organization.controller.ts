import { Response } from 'express';
import { prisma } from '../config/database';
import { AuthRequest } from '../middleware/auth';

interface OrgNode {
  id: string;
  employeeId: string;
  name: string;
  designation: string;
  department: string;
  role: string;
  status: string;
  profileImage?: string;
  children: OrgNode[];
}

const buildTree = (employees: any[], parentId: string | null = null): OrgNode[] => {
  return employees
    .filter((emp) => emp.managerId === parentId)
    .map((emp) => ({
      id: emp.id,
      employeeId: emp.employeeId,
      name: emp.name,
      designation: emp.designation,
      department: emp.department,
      role: emp.role,
      status: emp.status,
      profileImage: emp.profileImage || null,
      children: buildTree(employees, emp.id),
    }));
};

export const getOrgTree = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const employees = await prisma.employee.findMany({
      where: { isDeleted: false },
      select: {
        id: true,
        employeeId: true,
        name: true,
        designation: true,
        department: true,
        role: true,
        status: true,
        managerId: true,
        profileImage: true,
      },
      orderBy: { name: 'asc' },
    });

    const tree = buildTree(employees, null);
    res.status(200).json({ success: true, data: tree });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
