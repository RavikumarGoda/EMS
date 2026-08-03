# Workforce Management Platform (WMP) — API Documentation

This document outlines the API endpoints, request schemas, authentication requirements, and response structures for the WMP backend.

## 📌 Global Configuration
* **Base URL**: `http://localhost:5000/api` (Local Dev) or configured via `NEXT_PUBLIC_API_URL`
* **Content-Type**: `application/json` (except for CSV import which is `multipart/form-data`)

---

## 🔒 Authentication & Headers
Protected endpoints require a JSON Web Token (JWT) sent via the `Authorization` header:

```http
Authorization: Bearer <access_token>
```

---

## 📂 Auth Endpoints

### 1. User Login
Authenticate a user and retrieve access/refresh tokens.
* **Method & Path**: `POST /auth/login`
* **Auth Required**: No
* **Request Body**:
  ```json
  {
    "email": "admin@wmp.com",
    "password": "password"
  }
  ```
* **Success Response (200 OK)**:
  ```json
  {
    "success": true,
    "message": "Login successful",
    "data": {
      "accessToken": "eyJhbGciOiJIUzI1NiIsIn...",
      "refreshToken": "eyJhbGciOiJIUzI1NiIsIn...",
      "employee": {
        "id": "c1a2b3c4-d5e6-f7g8...",
        "employeeId": "EMP-0001",
        "name": "Admin User",
        "email": "admin@wmp.com",
        "role": "SUPER_ADMIN",
        "department": "IT",
        "designation": "System Admin",
        "status": "ACTIVE",
        "profileImage": "data:image/png;base64,..."
      }
    }
  }
  ```
* **Error Response (401 Unauthorized)**:
  ```json
  {
    "success": false,
    "message": "Invalid credentials"
  }
  ```

---

### 2. User Logout
Invalidate user session and delete refresh tokens from the database.
* **Method & Path**: `POST /auth/logout`
* **Auth Required**: Yes
* **Success Response (200 OK)**:
  ```json
  {
    "success": true,
    "message": "Logged out successfully"
  }
  ```

---

### 3. Refresh Access Token
Generate a new short-lived access token using a valid refresh token.
* **Method & Path**: `POST /auth/refresh`
* **Auth Required**: No
* **Request Body**:
  ```json
  {
    "refreshToken": "eyJhbGciOiJIUzI1NiIsIn..."
  }
  ```
* **Success Response (200 OK)**:
  ```json
  {
    "success": true,
    "message": "Token refreshed",
    "data": {
      "accessToken": "eyJhbGciOiJIUzI1NiIsIn..."
    }
  }
  ```

---

### 4. Get Current User Profile
Fetch info of currently authenticated user.
* **Method & Path**: `GET /auth/me`
* **Auth Required**: Yes
* **Success Response (200 OK)**:
  ```json
  {
    "success": true,
    "data": {
      "id": "c1a2b3c4-...",
      "email": "admin@wmp.com",
      "role": "SUPER_ADMIN",
      "name": "Admin User",
      "profileImage": "data:image/png;base64,..."
    }
  }
  ```

---

## 📂 Employee Endpoints

### 1. List Employees (with Filter, Search & Pagination)
Retrieve a list of employees.
* **Method & Path**: `GET /employees`
* **Auth Required**: Yes
* **Query Parameters**:
  * `search` (string, optional): Filters by name or email.
  * `department` (string, optional): Filters by department name (e.g. `Engineering`, `HR`).
  * `role` (string, optional): `SUPER_ADMIN`, `HR_MANAGER`, `EMPLOYEE`.
  * `status` (string, optional): `ACTIVE` or `INACTIVE`.
  * `sortBy` (string, optional): Sort by `name`, `joiningDate`, or `salary`.
  * `order` (string, optional): `asc` or `desc`.
  * `page` (number, optional): Page index (default: `1`).
  * `limit` (number, optional): Employees per page (default: `10`).
* **Success Response (200 OK)**:
  ```json
  {
    "success": true,
    "data": [
      {
        "id": "c1a2b3...",
        "employeeId": "EMP-0010",
        "name": "Jane Doe",
        "email": "jane@wmp.com",
        "phone": "+91-9876543210",
        "department": "Engineering",
        "designation": "Backend Engineer",
        "salary": 85000,
        "joiningDate": "2024-03-15T00:00:00.000Z",
        "status": "ACTIVE",
        "role": "EMPLOYEE",
        "profileImage": null
      }
    ],
    "pagination": {
      "total": 24,
      "page": 1,
      "limit": 10,
      "totalPages": 3
    }
  }
  ```

---

### 2. Get Employee Details
* **Method & Path**: `GET /employees/:id`
* **Auth Required**: Yes
* **Success Response (200 OK)**:
  ```json
  {
    "success": true,
    "data": {
      "id": "c1a2b3...",
      "employeeId": "EMP-0010",
      "name": "Jane Doe",
      "email": "jane@wmp.com",
      "phone": "+91-9876543210",
      "department": "Engineering",
      "designation": "Backend Engineer",
      "salary": 85000,
      "joiningDate": "2024-03-15T00:00:00.000Z",
      "status": "ACTIVE",
      "role": "EMPLOYEE",
      "profileImage": "data:image/png;base64,...",
      "managerId": "m1a2b3...",
      "manager": {
        "id": "m1a2b3...",
        "name": "Jane Manager"
      }
    }
  }
  ```

---

### 3. Create Employee
* **Method & Path**: `POST /employees`
* **Auth Required**: Yes (`SUPER_ADMIN` or `HR_MANAGER` only)
* **Request Body**:
  ```json
  {
    "name": "Alice Smith",
    "email": "alice@wmp.com",
    "phone": "+91-9876543211",
    "department": "HR",
    "designation": "HR Generalist",
    "salary": 60000,
    "joiningDate": "2026-07-16",
    "status": "ACTIVE",
    "role": "EMPLOYEE",
    "password": "SecurePassword123",
    "managerId": null
  }
  ```
* **Success Response (201 Created)**:
  ```json
  {
    "success": true,
    "message": "Employee created successfully",
    "data": {
      "id": "new-uuid-...",
      "employeeId": "EMP-0026",
      "name": "Alice Smith",
      "email": "alice@wmp.com",
      ...
    }
  }
  ```

---

### 4. Update Employee Details
Allows updating personal information, employment records, or profile photos (Base64 string).
* **Method & Path**: `PUT /employees/:id`
* **Auth Required**: Yes (`SUPER_ADMIN`, `HR_MANAGER`, or the employee updating their own profile)
* **Role Restraints**:
  * **Employee**: Can only edit their own `name`, `phone`, and `profileImage` fields.
  * **HR Manager**: Can edit all fields except deleting records, or assigning the `SUPER_ADMIN` role.
  * **Super Admin**: Full edit rights.
* **Request Body**:
  ```json
  {
    "name": "Jane Doe Updated",
    "phone": "+91-9876543299",
    "profileImage": "data:image/png;base64,iVBORw0KGgoAAAANS...",
    "department": "Engineering",
    "designation": "Lead Backend Engineer",
    "salary": 95000,
    "status": "ACTIVE",
    "role": "EMPLOYEE",
    "managerId": "m1a2b3..."
  }
  ```
* **Success Response (200 OK)**:
  ```json
  {
    "success": true,
    "message": "Employee updated successfully",
    "data": {
      "id": "c1a2b3...",
      "name": "Jane Doe Updated",
      ...
    }
  }
  ```

---

### 5. Soft Delete Employee
* **Method & Path**: `DELETE /employees/:id`
* **Auth Required**: Yes (`SUPER_ADMIN` only)
* **Success Response (200 OK)**:
  ```json
  {
    "success": true,
    "message": "Employee deleted successfully"
  }
  ```

---

### 6. CSV Bulk Import
Import employees in bulk from a CSV file.
* **Method & Path**: `POST /employees/import/csv`
* **Auth Required**: Yes (`SUPER_ADMIN` only)
* **Request Format**: `multipart/form-data`
* **Form Field**: `file` (a CSV file containing headers: `name,email,phone,department,designation,salary,joiningDate,role,password`)
* **Success Response (200 OK)**:
  ```json
  {
    "success": true,
    "message": "Successfully imported 5 employees"
  }
  ```

---

## 📂 Organization Endpoints

### 1. Get Hierarchy Tree
Returns a recursive nested tree structure showing who reports to whom.
* **Method & Path**: `GET /organization/tree`
* **Auth Required**: Yes
* **Success Response (200 OK)**:
  ```json
  {
    "success": true,
    "data": [
      {
        "id": "ceo-uuid-...",
        "name": "Mr. CEO",
        "designation": "Chief Executive Officer",
        "department": "Management",
        "profileImage": null,
        "role": "SUPER_ADMIN",
        "reportees": [
          {
            "id": "mgr-uuid-...",
            "name": "Jane Manager",
            "designation": "Engineering Manager",
            "department": "Engineering",
            "profileImage": "data:image/png;base64,...",
            "role": "HR_MANAGER",
            "reportees": []
          }
        ]
      }
    ]
  }
  ```

---

## 📂 Dashboard Endpoints

### 1. Stats Counter Summary
* **Method & Path**: `GET /dashboard/stats`
* **Auth Required**: Yes
* **Success Response (200 OK)**:
  ```json
  {
    "success": true,
    "data": {
      "totalEmployees": 25,
      "activeEmployees": 22,
      "inactiveEmployees": 3,
      "totalDepartments": 5
    }
  }
  ```

### 2. Department Distribution
* **Method & Path**: `GET /dashboard/department-distribution`
* **Auth Required**: Yes
* **Success Response (200 OK)**:
  ```json
  {
    "success": true,
    "data": [
      { "name": "Engineering", "value": 12 },
      { "name": "HR", "value": 4 },
      { "name": "Marketing", "value": 5 }
    ]
  }
  ```

### 3. Monthly Joiners Timeline
* **Method & Path**: `GET /dashboard/monthly-joiners`
* **Auth Required**: Yes
* **Success Response (200 OK)**:
  ```json
  {
    "success": true,
    "data": [
      { "month": "Jan 2026", "count": 2 },
      { "month": "Feb 2026", "count": 4 }
    ]
  }
  ```

### 4. Role Distribution
* **Method & Path**: `GET /dashboard/role-distribution`
* **Auth Required**: Yes
* **Success Response (200 OK)**:
  ```json
  {
    "success": true,
    "data": [
      { "name": "SUPER_ADMIN", "value": 1 },
      { "name": "HR_MANAGER", "value": 3 },
      { "name": "EMPLOYEE", "value": 21 }
    ]
  }
  ```
