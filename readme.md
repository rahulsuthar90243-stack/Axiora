# Axiora Business Operations Platform

Axiora is a role-based business operations platform for managing company users, projects, support tickets, notifications, finance records, and role-specific dashboards. It contains a React/Vite frontend and an Express/MongoDB backend.

![Axiora business operations platform preview](./BM_Frontend/BMS/src/assets/AXIORAPlatform.png)

## Features

- Split registration flow:
  - create a company workspace and initial administrator account;
  - join an existing workspace using a workspace code or invite link.
- JWT authentication through an HTTP-only `token` cookie or the `Authorization: Bearer <token>` header.
- Pending approval workflow for users requesting workspace access.
- Role-based navigation and route protection for admin, manager, employee, and customer users.
- Admin user management, including creating managed users, updating details, changing access status, and assigning roles.
- Company-scoped project management with project members and project status tracking.
- Drag-and-drop Kanban-style ticket management with status, priority, assignee, project, due date, overdue indicators, and ticket updates.
- Admin dashboard, project and ticket views, customer dashboard, notifications, and a BMP API documentation page.
- Finance, revenue, payment, expense, invoice, and settings pages for the admin section.
- OpenAPI 3 specification for the available backend API.

## Technology Stack

| Area | Technology |
| --- | --- |
| Frontend | React 19, React Router, Vite, Tailwind CSS, Lucide icons, Recharts, dnd-kit |
| Backend | Node.js, Express 5 |
| Database | MongoDB with Mongoose |
| Authentication | JWT, bcrypt, HTTP-only cookies |
| API documentation | OpenAPI 3 JSON |

## Project Layout

```text
Backend/
  server.js
  src/
    app.js
    controllers/
    models/
    routers/
    authenticatio.Middleware/
    docs/openapi.json
BM_Frontend/BMS/
  src/
    App.jsx
    assets/
    components/
    config/
    context/
    layouts/
    pages/
    routers/
    services/
testing.md
readme.md
```

## Requirements

- Node.js 18 or newer
- npm
- MongoDB, local or hosted

## Local Setup

### 1. Start the backend

```bash
cd Backend
npm install
```

Create `Backend/.env`:

```env
PORT=4000
MONGODB_URL=mongodb://127.0.0.1:27017
DB_NAME=business_management
JWT_SECRET=replace_with_a_long_random_secret
NODE_ENV=development
```

Both `MONGODB_URL` and `JWT_SECRET` are required. `DB_NAME` is used for the MongoDB connection.

Start the API:

```bash
npm run dev
```

Use `npm start` for a normal Node.js process. The API is available at `http://localhost:4000/api`, and `GET /` returns `Business Management System`.

### 2. Start the frontend

Open a second terminal:

```bash
cd BM_Frontend/BMS
npm install
npm run dev
```

Vite serves the frontend at `http://localhost:5173` by default.

The frontend development setup currently uses `http://localhost:4000` directly for authentication and API requests. CORS permits local localhost origins.

## Frontend Routes

### Entry points

| Route | Purpose |
| --- | --- |
| `/` | Redirect to the appropriate role dashboard or registration page |
| `/register` | Choose company creation or workspace joining |
| `/register/company` | Create a company workspace and initial admin account |
| `/register/join` | Submit an access request using a workspace code or invite link |
| `/login` | Sign in to an approved account |

### Admin

| Route | Status |
| --- | --- |
| `/admin/dashboard` | Implemented dashboard |
| `/admin/users` | Implemented user management |
| `/admin/customers` | Customer list page |
| `/admin/projects` | Implemented project management |
| `/admin/tickets` | Implemented ticket management |
| `/admin/finance/dashboard` | Finance dashboard |
| `/admin/finance/invoices` | Invoice management |
| `/admin/finance/payments` | Payment management |
| `/admin/finance/expenses` | Expense management |
| `/admin/finance/revenue` | Revenue management |
| `/admin/settings` | Settings page |
| `/admin/api-docs` | Embedded API documentation portal |

### Role sections

- `/manager/*` contains manager ticket management plus placeholders for dashboards, projects, team members, reports, calendar, messages, and settings.
- `/employee/*` contains employee ticket management plus placeholders for tasks, projects, time tracking, schedule, calendar, messages, settings, and profile.
- `/customer/*` contains a customer dashboard and ticket management; other customer destinations are placeholders.

## Registration and Access Roles

Company registration creates the first user with the `admin` role and approved access.

Users joining a workspace submit a pending access request. The new account is assigned the `employee` role until an admin approves or rejects it. User roles are:

- `admin`
- `manager`
- `employee`
- `customer`

Only approved users can log in.

## API Reference

All API paths below are mounted under `/api`. Protected endpoints require a valid login token.

### Authentication and company access

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| `POST` | `/api/company` | Public | Create a company and initial admin account |
| `POST` | `/api/register` | Public | Submit a workspace join/access request |
| `POST` | `/api/login` | Public | Sign in with email and password |
| `POST` | `/api/logout` | Authenticated | Clear the login cookie |
| `GET` | `/api/profile` | Authenticated | Get the signed-in user's profile |
| `GET` | `/api/getcompany/:adminId` | Admin | Get company information |
| `POST` | `/api/approve/:userId` | Admin | Approve a pending access request |
| `POST` | `/api/reject/:userId` | Admin | Reject a pending access request |

Company registration requires `companyName`, `companyEmail`, `workspaceCode`, and complete `contactDetails`. Join requests require `username`, `email`, `workspaceCode`, and `password`.

### Users and notifications

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/users` | Admin | List users in the administrator's company |
| `POST` | `/api/users` | Admin | Create a managed company user |
| `PATCH` | `/api/users/:userId` | Admin | Update username, email, role, or access status |
| `PATCH` | `/api/users/:userId/role` | Admin, manager | Change a user's role |
| `GET` | `/api/notifications` | Authenticated | Get recent notifications |
| `PATCH` | `/api/notifications/read` | Authenticated | Mark notifications as read |
| `GET` | `/api/activity/logs` | Authenticated | Get activity logs |

Managed user access statuses are `pending`, `approved`, and `rejected`.

### Dashboards

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/admin` | Admin | Admin dashboard data |
| `GET` | `/api/status/card` | Admin | Admin status cards |
| `GET` | `/api/status/project` | Admin | Project status summary |
| `GET` | `/api/manager` | Admin, manager | Manager dashboard data |
| `GET` | `/api/employee` | Admin, manager, employee | Employee dashboard data |
| `GET` | `/api/customer` | Authenticated | Customer dashboard data |

### Projects

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| `POST` | `/api/project` | Admin, manager | Create a project |
| `PATCH` | `/api/project/:projectId` | Admin, manager | Update a project |
| `DELETE` | `/api/project/:projectId` | Admin, manager | Delete a project |
| `GET` | `/api/get/project` | Authenticated | List projects visible to the signed-in user |
| `GET` | `/api/employees` | Admin, manager, employee | List company employees |
| `POST` | `/api/:projectId/members` | Authenticated | Add a project member |

Project statuses are `planned`, `active`, `on-hold`, `completed`, and `cancelled`.

### Tickets

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| `POST` | `/api/ticket/:projectId` | Authenticated | Create a project ticket |
| `GET` | `/api/tickets` | Authenticated | List visible tickets |
| `POST` | `/api/update/ticket/:ticketId` | Authenticated | Update a ticket |
| `POST` | `/api/delete/ticket/:ticketId` | Authenticated | Delete a ticket |

Ticket statuses include `open`, `in_progress`, `in_review`, `resolved`, `closed`, and `escalated`. Priorities are `low`, `medium`, `high`, and `critical`.

### Finance

The backend also exposes expense, revenue, invoice, manual payment, and payment endpoints under `/api`. Review `Backend/src/routers/` and `Backend/src/docs/openapi.json` for the exact mounted paths and payloads.

## Authentication and Security

The API accepts the `token` HTTP-only cookie or a bearer token in the `Authorization` header.

- Login and company registration set the authentication cookie.
- Keep `JWT_SECRET` private and replace the development secret in production.
- Use HTTPS in production and set `NODE_ENV=production` so the cookie is marked secure.
- Do not commit real MongoDB credentials or JWT secrets.
- API and frontend origins should be reviewed before deployment.

## Testing

The repository includes `testing.md` with authentication, role authorization, registration, user management, project, ticket, security, responsive UI, and end-to-end smoke test scenarios.

Before manual testing:

1. Start MongoDB.
2. Start the backend on port `4000`.
3. Start the frontend on port `5173`.
4. Create a company through `/register/company`.
5. Use `/register/join` to test pending employee access.
6. Approve or reject requests through the admin user management page.

## API Documentation

The OpenAPI specification is stored at `Backend/src/docs/openapi.json`. The frontend includes an admin API documentation page at `/admin/api-docs`.
