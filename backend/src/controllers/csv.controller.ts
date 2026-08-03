import { Response } from 'express';
import { parse } from 'csv-parse/sync';
import bcrypt from 'bcryptjs';
import { prisma } from '../config/database';
import { AuthRequest } from '../middleware/auth';
import { Department, Role, Status } from '@prisma/client';

export const importCSV = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.file) {
      res.status(400).json({ success: false, message: 'No file uploaded' });
      return;
    }

    const content = req.file.buffer.toString('utf-8');
    const records: any[] = parse(content, { columns: true, skip_empty_lines: true, trim: true });

    const results = { created: 0, errors: [] as string[] };

    for (const record of records) {
      try {
        const { name, email, phone, department, designation, salary, joiningDate, status, role, profileImage, profile_image } = record;
        const imgUrl = profileImage || profile_image || null;

        if (!name || !email || !department || !designation) {
          results.errors.push(`Row for ${email || 'unknown'}: missing required fields`);
          continue;
        }

        if (!Object.values(Department).includes(department as Department)) {
          results.errors.push(`Row for ${email}: invalid department '${department}'`);
          continue;
        }

        const existing = await prisma.employee.findUnique({ where: { email } });
        if (existing) {
          results.errors.push(`Row for ${email}: email already exists`);
          continue;
        }

        const count = await prisma.employee.count();
        const employeeId = `EMP-${String(count + 1).padStart(4, '0')}`;
        const hashedPassword = await bcrypt.hash('WMP@123', 10);

        await prisma.employee.create({
          data: {
            employeeId,
            name,
            email,
            phone: phone || null,
            password: hashedPassword,
            department: department as Department,
            designation,
            salary: parseFloat(salary) || 0,
            joiningDate: joiningDate ? new Date(joiningDate) : new Date(),
            status: (Object.values(Status).includes(status as Status) ? status : 'ACTIVE') as Status,
            role: (Object.values(Role).includes(role as Role) ? role : 'EMPLOYEE') as Role,
            profileImage: imgUrl,
          },
        });
        results.created++;
      } catch (err) {
        results.errors.push(`Row error: ${(err as Error).message}`);
      }
    }

    res.status(200).json({
      success: true,
      message: `Imported ${results.created} employees`,
      data: results,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'CSV import failed' });
  }
};
