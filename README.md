# Employee Management System (EMS)

A full-stack **Employee Management System** built as a Full Stack Developer Hiring Assignment.

![EMS Dashboard](https://ui-avatars.com/api/?name=EMS+Dashboard&background=6366f1&color=fff&size=128)

## 🚀 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14 (App Router) + TypeScript |
| Styling | Tailwind CSS + Custom Design System |
| Charts | Recharts |
| Backend | Node.js + Express.js |
| Database | PostgreSQL (Neon DB) via Prisma ORM |
| Auth | JWT (Access + Refresh Tokens) + bcrypt |
| Testing | Jest + Supertest |
| Deployment | Vercel (Frontend) + Render (Backend) |

## 📋 Features

### ✅ Core Features
- **Authentication** — Login/logout with JWT, bcrypt password hashing, protected routes, auto refresh token
- **Role-Based Access Control** — Super Admin, HR Manager, Employee with granular per-route enforcement
- **Dashboard** — Stats cards, department pie chart, role bar chart, monthly joiners chart
- **Employee CRUD** — Create, read, update, soft delete with **device PNG/JPG profile photo uploads** (converted to Base64 strings on-the-fly and persisted in PostgreSQL)
- **Org Hierarchy** — Assign managers, circular reference prevention, interactive expandable tree
- **Search, Filter & Sort** — Debounced search, multi-filter, column sort, paginated results

### ⭐ Bonus Features
- **Profile Photo Device Upload** — drag-and-drop file picker with image previews converting file attachments (<2MB) to Base64
- **CSV Import** — Upload a CSV file to bulk-import employees (Super Admin only)
- **Dark/Light Mode** — Theme toggle persisted to preference
- **Docker** — Docker Compose for full-stack containerization
- **Unit Tests** — Jest + Supertest covering auth, CRUD, RBAC, and circular checks
- **Pagination** — Server-side pagination with controls
- **Soft Delete** — Employees marked as deleted but not removed from DB

## 🔑 Default Login Credentials (after seeding)

| Role | Email | Password |
|---|---|---|
| Super Admin | admin@ems.com | EMS@123 |
| HR Manager | hr@ems.com | EMS@123 |
| Employee | neha@ems.com | EMS@123 |

## ⚙️ Local Setup

### Prerequisites
- Node.js v18+
- PostgreSQL database (Neon DB recommended)

### Backend

```bash
cd backend
cp .env.example .env
# Edit .env with your DATABASE_URL (Neon DB connection string)

npm install
npm run db:generate        # generate Prisma client
npm run db:migrate         # run migrations
npm run db:seed            # seed 25+ demo employees
npm run dev                # start dev server on :5000
```

### Frontend

```bash
cd frontend
# Edit .env.local — set NEXT_PUBLIC_API_URL=http://localhost:5000/api

npm install
npm run dev                # start Next.js on :3000
```

### Docker (Full Stack)

```bash
# Create .env at root with DATABASE_URL, JWT_SECRET, JWT_REFRESH_SECRET
docker-compose up --build
```

## 🧪 Running Tests

```bash
cd backend
npm test
```

## 📡 API Documentation

For detailed information on headers, query parameters, request body schemas, and JSON response examples for every endpoint, please refer to the full [API Documentation (API.md)](./API.md).

### Auth
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/login` | No | Login |
| POST | `/api/auth/logout` | Yes | Logout |
| GET | `/api/auth/me` | Yes | Get current user |
| POST | `/api/auth/refresh` | No | Refresh access token |

### Employees
| Method | Endpoint | Role | Description |
|---|---|---|---|
| GET | `/api/employees` | All | List (paginated, filtered) |
| POST | `/api/employees` | SA/HR | Create employee |
| GET | `/api/employees/:id` | All | Get single employee |
| PUT | `/api/employees/:id` | SA/HR/Self | Update employee |
| DELETE | `/api/employees/:id` | SA only | Soft delete |
| GET | `/api/employees/:id/reportees` | All | Direct reports |
| PATCH | `/api/employees/:id/manager` | SA/HR | Assign manager |
| POST | `/api/employees/import/csv` | SA only | CSV import |

### Organization
| Method | Endpoint | Role | Description |
|---|---|---|---|
| GET | `/api/organization/tree` | All | Full org hierarchy tree |

### Dashboard
| Method | Endpoint | Role | Description |
|---|---|---|---|
| GET | `/api/dashboard/stats` | All | Summary stats |
| GET | `/api/dashboard/department-distribution` | All | Dept breakdown |
| GET | `/api/dashboard/monthly-joiners` | All | Monthly joiners |
| GET | `/api/dashboard/role-distribution` | All | Role breakdown |

### Query Parameters (GET /api/employees)
| Param | Type | Description |
|---|---|---|
| `search` | string | Filter by name or email |
| `department` | string | Filter by department |
| `role` | string | Filter by role |
| `status` | string | ACTIVE or INACTIVE |
| `sortBy` | string | name, joiningDate, salary |
| `order` | string | asc or desc |
| `page` | number | Page number (default: 1) |
| `limit` | number | Per page (default: 10, max: 100) |

## 🗂️ Project Structure

```
EMS/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma     # DB schema
│   │   └── seed.ts           # Demo data seeder
│   ├── src/
│   │   ├── config/           # Prisma client
│   │   ├── controllers/      # auth, employee, org, dashboard, csv
│   │   ├── middleware/        # auth guard, RBAC, error handler
│   │   ├── routes/           # all API routes
│   │   └── utils/            # JWT helpers
│   └── tests/                # Jest + Supertest tests
│
└── frontend/
    ├── app/
    │   ├── login/            # Login page
    │   ├── dashboard/        # Dashboard page + layout
    │   ├── employees/        # List, detail, new, edit pages
    │   ├── organization/     # Org tree page
    │   └── profile/          # My profile page
    ├── components/           # EmployeeForm component
    ├── contexts/             # AuthContext
    ├── lib/                  # Axios API client
    └── types/                # TypeScript interfaces
```

## 🚢 Deployment

- **Frontend** → Deploy `frontend/` to Vercel, set `NEXT_PUBLIC_API_URL` env var
- **Backend** → Deploy `backend/` to Render, set all `.env` variables
- **Database** → Neon DB (PostgreSQL serverless) — run `prisma migrate deploy` then `db:seed`

## 👤 Author

Built by **RavikumarGoda** as a Full Stack Developer Hiring Assignment.

GitHub: https://github.com/RavikumarGoda/EMS
