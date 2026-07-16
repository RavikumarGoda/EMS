export type Role = 'SUPER_ADMIN' | 'HR_MANAGER' | 'EMPLOYEE';
export type Status = 'ACTIVE' | 'INACTIVE';
export type Department =
  | 'Engineering'
  | 'HR'
  | 'Finance'
  | 'Marketing'
  | 'Operations'
  | 'Product'
  | 'Design'
  | 'Sales';

export interface Employee {
  id: string;
  employeeId: string;
  name: string;
  email: string;
  phone?: string;
  department: Department;
  designation: string;
  salary: number;
  joiningDate: string;
  status: Status;
  role: Role;
  managerId?: string;
  manager?: {
    id: string;
    name: string;
    designation: string;
    department?: Department;
  };
  reportees?: {
    id: string;
    name: string;
    designation: string;
    department: Department;
    status: Status;
  }[];
  profileImage?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface AuthUser {
  id: string;
  employeeId: string;
  name: string;
  email: string;
  role: Role;
  department: Department;
  designation: string;
  status: Status;
  profileImage?: string;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  employee: AuthUser;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export interface DashboardStats {
  totalEmployees: number;
  activeEmployees: number;
  inactiveEmployees: number;
  departmentCount: number;
}

export interface DeptDistribution {
  department: Department;
  count: number;
}

export interface MonthlyJoiners {
  month: string;
  count: number;
}

export interface RoleDistribution {
  role: Role;
  count: number;
}

export interface OrgNode {
  id: string;
  employeeId: string;
  name: string;
  designation: string;
  department: Department;
  role: Role;
  status: Status;
  profileImage?: string;
  children: OrgNode[];
}

export interface EmployeeFormData {
  name: string;
  email: string;
  phone?: string;
  password?: string;
  department: Department;
  designation: string;
  salary: number;
  joiningDate: string;
  status: Status;
  role: Role;
  managerId?: string;
  profileImage?: string;
}
