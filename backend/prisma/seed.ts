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

  const password = await hash('WMP@123');

  // ─── Super Admin ─────────────────────────────────────
  const superAdmin = await prisma.employee.create({
    data: {
      employeeId: 'EMP-0001',
      name: 'Ravi Kumar',
      email: 'admin@wmp.com',
      phone: '+91-9876543210',
      password,
      department: Department.Engineering,
      designation: 'CTO',
      salary: 250000,
      joiningDate: new Date('2020-01-15'),
      status: Status.ACTIVE,
      role: Role.SUPER_ADMIN,
      profileImage: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
    },
  });

  // ─── HR Manager ─────────────────────────────────────
  const hrManager = await prisma.employee.create({
    data: {
      employeeId: 'EMP-0002',
      name: 'Priya Sharma',
      email: 'hr@wmp.com',
      phone: '+91-9876543211',
      password,
      department: Department.HR,
      designation: 'HR Manager',
      salary: 120000,
      joiningDate: new Date('2020-03-10'),
      status: Status.ACTIVE,
      role: Role.HR_MANAGER,
      managerId: superAdmin.id,
      profileImage: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop&crop=face',
    },
  });

  // ─── Engineering Team ───────────────────────────────
  const engManager = await prisma.employee.create({
    data: {
      employeeId: 'EMP-0003',
      name: 'Arjun Mehta',
      email: 'arjun@wmp.com',
      phone: '+91-9876543212',
      password,
      department: Department.Engineering,
      designation: 'Engineering Manager',
      salary: 180000,
      joiningDate: new Date('2020-06-01'),
      status: Status.ACTIVE,
      role: Role.EMPLOYEE,
      managerId: superAdmin.id,
      profileImage: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&h=150&fit=crop&crop=face',
    },
  });

  const employees = [
    { name: 'Neha Gupta', email: 'neha@wmp.com', department: Department.Engineering, designation: 'Senior Software Engineer', salary: 140000, joining: '2021-01-15', managerId: engManager.id, img: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face' },
    { name: 'Kiran Patel', email: 'kiran@wmp.com', department: Department.Engineering, designation: 'Software Engineer', salary: 95000, joining: '2021-07-20', managerId: engManager.id, img: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face' },
    { name: 'Rohit Singh', email: 'rohit@wmp.com', department: Department.Engineering, designation: 'Backend Developer', salary: 105000, joining: '2022-02-10', managerId: engManager.id, img: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=face' },
    { name: 'Ananya Das', email: 'ananya@wmp.com', department: Department.Engineering, designation: 'Frontend Developer', salary: 98000, joining: '2022-05-15', managerId: engManager.id, img: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop&crop=face' },
    { name: 'Vikram Nair', email: 'vikram@wmp.com', department: Department.Engineering, designation: 'DevOps Engineer', salary: 125000, joining: '2021-11-01', managerId: engManager.id, img: 'https://images.unsplash.com/photo-1519345182560-3f2917c472ef?w=150&h=150&fit=crop&crop=face' },

    // Product
    { name: 'Sneha Joshi', email: 'sneha@wmp.com', department: Department.Product, designation: 'Product Manager', salary: 155000, joining: '2020-09-01', managerId: superAdmin.id, img: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&h=150&fit=crop&crop=face' },
    { name: 'Abhishek Kumar', email: 'abhishek@wmp.com', department: Department.Product, designation: 'Product Analyst', salary: 85000, joining: '2022-01-10', managerId: null, img: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&h=150&fit=crop&crop=face' },
    { name: 'Pooja Reddy', email: 'pooja@wmp.com', department: Department.Product, designation: 'UX Researcher', salary: 90000, joining: '2022-08-20', managerId: null, img: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&h=150&fit=crop&crop=face' },

    // Design
    { name: 'Raj Malhotra', email: 'raj@wmp.com', department: Department.Design, designation: 'Lead Designer', salary: 135000, joining: '2021-03-15', managerId: superAdmin.id, img: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=150&h=150&fit=crop&crop=face' },
    { name: 'Kavitha Iyer', email: 'kavitha@wmp.com', department: Department.Design, designation: 'UI Designer', salary: 88000, joining: '2022-06-01', managerId: null, img: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&crop=face' },

    // Finance
    { name: 'Sanjay Verma', email: 'sanjay@wmp.com', department: Department.Finance, designation: 'Finance Manager', salary: 145000, joining: '2020-11-15', managerId: superAdmin.id, img: 'https://images.unsplash.com/photo-1489980508314-941910ded1f4?w=150&h=150&fit=crop&crop=face' },
    { name: 'Deepika Pillai', email: 'deepika@wmp.com', department: Department.Finance, designation: 'Financial Analyst', salary: 78000, joining: '2022-04-10', managerId: null, img: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=150&h=150&fit=crop&crop=face' },

    // Marketing
    { name: 'Arun Bose', email: 'arun@wmp.com', department: Department.Marketing, designation: 'Marketing Manager', salary: 130000, joining: '2021-02-01', managerId: superAdmin.id, img: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&h=150&fit=crop&crop=face' },
    { name: 'Meera Kulkarni', email: 'meera@wmp.com', department: Department.Marketing, designation: 'Digital Marketing Specialist', salary: 75000, joining: '2022-09-15', managerId: null, img: 'https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?w=150&h=150&fit=crop&crop=face' },
    { name: 'Suresh Rao', email: 'suresh@wmp.com', department: Department.Marketing, designation: 'Content Strategist', salary: 72000, joining: '2023-01-10', managerId: null, img: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&h=150&fit=crop&crop=face' },

    // Sales
    { name: 'Divya Menon', email: 'divya@wmp.com', department: Department.Sales, designation: 'Sales Manager', salary: 140000, joining: '2020-08-01', managerId: superAdmin.id, img: 'https://images.unsplash.com/photo-1589156280159-27698a70f29e?w=150&h=150&fit=crop&crop=face' },
    { name: 'Rahul Chauhan', email: 'rahul@wmp.com', department: Department.Sales, designation: 'Sales Executive', salary: 65000, joining: '2022-03-20', managerId: null, img: 'https://images.unsplash.com/photo-1501196354995-cbb51c65aaea?w=150&h=150&fit=crop&crop=face' },
    { name: 'Swati Pandey', email: 'swati@wmp.com', department: Department.Sales, designation: 'Business Development Rep', salary: 70000, joining: '2023-02-15', managerId: null, img: 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=150&h=150&fit=crop&crop=face' },

    // Operations
    { name: 'Manoj Tiwari', email: 'manoj@wmp.com', department: Department.Operations, designation: 'Operations Manager', salary: 135000, joining: '2021-04-01', managerId: superAdmin.id, img: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=150&h=150&fit=crop&crop=face' },
    { name: 'Rekha Shetty', email: 'rekha@wmp.com', department: Department.Operations, designation: 'Operations Analyst', salary: 70000, joining: '2022-10-01', managerId: null, img: 'https://images.unsplash.com/photo-1554151228-14d9def656e4?w=150&h=150&fit=crop&crop=face' },

    // HR Team
    { name: 'Akash Tomar', email: 'akash@wmp.com', department: Department.HR, designation: 'HR Executive', salary: 60000, joining: '2022-07-15', managerId: hrManager.id, status: Status.INACTIVE, img: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=face' },
    { name: 'Sunita Bhatt', email: 'sunita@wmp.com', department: Department.HR, designation: 'Talent Acquisition Specialist', salary: 72000, joining: '2023-01-20', managerId: hrManager.id, img: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&crop=face' },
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
        profileImage: emp.img,
      },
    });
    counter++;

    // Map manager IDs for the second pass
    const key = emp.name.split(' ')[0].toLowerCase();
    if (createdIds[key] !== undefined) createdIds[key] = created.id;
  }

  // Second pass — assign managers to those left null (assign to their dept head)
  const snehaId = (await prisma.employee.findUnique({ where: { email: 'sneha@wmp.com' } }))?.id;
  const rajId = (await prisma.employee.findUnique({ where: { email: 'raj@wmp.com' } }))?.id;
  const sanjayId = (await prisma.employee.findUnique({ where: { email: 'sanjay@wmp.com' } }))?.id;
  const arunId = (await prisma.employee.findUnique({ where: { email: 'arun@wmp.com' } }))?.id;
  const divyaId = (await prisma.employee.findUnique({ where: { email: 'divya@wmp.com' } }))?.id;
  const manojId = (await prisma.employee.findUnique({ where: { email: 'manoj@wmp.com' } }))?.id;

  const managerMap: Record<string, string | undefined> = {
    'abhishek@wmp.com': snehaId,
    'pooja@wmp.com': snehaId,
    'kavitha@wmp.com': rajId,
    'deepika@wmp.com': sanjayId,
    'meera@wmp.com': arunId,
    'suresh@wmp.com': arunId,
    'rahul@wmp.com': divyaId,
    'swati@wmp.com': divyaId,
    'rekha@wmp.com': manojId,
  };

  for (const [email, managerId] of Object.entries(managerMap)) {
    if (managerId) {
      await prisma.employee.update({ where: { email }, data: { managerId } });
    }
  }

  console.log('✅ Seed complete!');
  console.log('');
  console.log('📋 Login credentials:');
  console.log('  Super Admin → admin@wmp.com  / WMP@123');
  console.log('  HR Manager  → hr@wmp.com     / WMP@123');
  console.log('  Employee    → neha@wmp.com   / WMP@123');
  console.log(`  Total employees: ${counter - 1}`);
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
