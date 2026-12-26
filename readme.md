# Axiora Business Operations Platform

Axiora is a company-scoped business operations platform for managing users, projects, tasks, support tickets, direct messages, notifications, finance records, and role-specific dashboards.

The repository contains:

- a React 19 and Vite frontend;
- an Express 5 and MongoDB backend;
- JWT-based authentication;
- role-based access control;
- Socket.IO realtime messaging and notifications;
- OpenAPI 3 API documentation;
- a TypeScript MCP server (`Copilot_Server`) for authenticated AXIORA Copilot;
- Dockerfiles and GitHub Actions CI/CD workflows for containerized deployment.

![Axiora business operations platform preview](./BM_Frontend/BMS/src/assets/AXIORA_Banner.png)

## Core Features

- Company creation with an initial administrator account.
- Workspace joining through a workspace code or invite link.
- Pending, approved, and rejected user access statuses.
- Role-based navigation for admin, manager, employee, and customer users.
- Company-scoped user, project, task, ticket, and finance management.
- Kanban-style ticket workflows with priority, assignee, due date, and status updates.
- Manager dashboard, team directory with workload snapshots, task assignment, employee task status updates, and delivery reports.
- Read-only employee project overview and interactive employee calendar & schedule workspace (`/employee/calendar`).
- Direct messaging with unread counts and read receipts.
- Realtime Socket.IO updates for messages and notifications.
- Notification dropdown with unread badges and activity timestamps.
- Admin activity logs and dashboard analytics.
- Revenue, expense, invoice, and payment management.
- Settings and account profile management.
- AXIORA Copilot workspace in the admin portal (`/admin/ai-copilot`) with conversation history, module scope toggles, and structured action cards.
- MCP tools for server health checks and authenticated retrieval of BMP projects, project statuses, tasks, tickets, and users.
- Embedded OpenAPI documentation portal.

## Technology Stack

| Area | Technology |
| --- | --- |
| Frontend | React 19, React Router 7, Vite 8, Tailwind CSS 4 |
| UI | Lucide React, Recharts, dnd-kit |
| Realtime | Socket.IO Client |
| Backend | Node.js, Express 5 |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcrypt, HTTP-only cookies |
| API documentation | OpenAPI 3 JSON |
| MCP and AI integration | TypeScript, Model Context Protocol SDK, Google GenAI, Zod |
| Containers and CI/CD | Docker (`node:22-alpine`), GitHub Actions |

## Project Structure

```text
.github/
  workflows/
    docker-publish.yml
    copilot-docker-publish.yml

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
  package.json

Backend/
  Dockerfile
  .Dockerignore
  server.js
  src/
    app.js
    authenticatio.Middleware/
    controllers/
    Database/
    docs/openapi.json
    models/
    routers/
    socket/
    Utils/
  package.json

Copilot_Server/
  Dockerfile
  .dockerignore
  tsconfig.json
  src/
    index.ts
    mcp/
      server.ts
      tools/
        health.tool.ts
        project.tool.ts
        task.tool.ts
        ticket.tool.ts
        user.tool.ts
    services/
      backendAPI.ts
  package.json

testing.md
readme.md
```

## Requirements

- Node.js 22 or newer (recommended; matches Docker and CI/CD)
- npm
- MongoDB, local or hosted
- Docker (optional, for containerized deployment)

## Local Development

### 1. Configure and start the backend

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
CLIENT_URL=http://localhost:5173
COPILOT_SERVER_URL=http://localhost:4100
```

`MONGODB_URL` and `JWT_SECRET` are required. `DB_NAME` selects the MongoDB database name, and `COPILOT_SERVER_URL` points to the Copilot MCP server.

Start the API and Socket.IO server:

```bash
npm run dev
```

Production-style process:

```bash
npm start
```

The backend runs at `http://localhost:4000`. The API is mounted under `/api`, and `GET /` returns `Business Management System`.

### 2. Configure and start the frontend

Open a second terminal:

```bash
cd BM_Frontend/BMS
npm install
npm run dev
```

The frontend is available at `http://localhost:5173` by default.

Create `BM_Frontend/BMS/.env` to configure the backend API URL:

```env
VITE_API_URL=http://localhost:4000
VITE_SOCKET_URL=http://localhost:4000
```

The frontend reads `VITE_API_URL` (or `VITE_API_BASE_URL`) and adds `/api` automatically; either variable can include `/api` already. The legacy `REACT_APP_API_BASE_URL` variable is also supported.

### Production and Docker deployment

- **Frontend (Vercel)**: Set `VITE_API_URL` to the public Render backend origin (for example `https://your-service.onrender.com`, without `localhost`) and redeploy after updating environment variables.
- **Backend (Render / Docker)**: Built from `Backend/Dockerfile` (exposes port `2000`). Set `CLIENT_URL` to the exact public Vercel origin (no trailing slash), plus `MONGODB_URL`, `JWT_SECRET`, and `COPILOT_SERVER_URL`.
- **Copilot Server (Render / Docker)**: Built from `Copilot_Server/Dockerfile` (exposes port `4100`, binds to `0.0.0.0` and reads `PORT` or `MCP_PORT`). Set `BMP_BACKEND_URL` to your backend `/api` URL (for example `https://your-backend.onrender.com/api`).
- **CI/CD**:
  - `.github/workflows/docker-publish.yml` tests `Backend` and pushes `<dockerhub-username>/axiora-backend` on `main`.
  - `.github/workflows/copilot-docker-publish.yml` typechecks/tests `Copilot_Server` and pushes `<dockerhub-username>/axiora-copilot` on `main`.

### 3. Configure and start the Copilot MCP server

Open a third terminal:

```bash
cd Copilot_Server
npm install
npm run dev
```

Create `Copilot_Server/.env`:

```env
MCP_PORT=4100
BMP_BACKEND_URL=http://localhost:4000/api
```

The MCP server listens on `0.0.0.0` (using `PORT`, `MCP_PORT`, or `4100` by default) and exposes its MCP endpoint at `/mcp`.

MCP requests must include the authenticated BMP JWT as a bearer token:

```http
Authorization: Bearer <jwt-token>
```

Available MCP tools:

| Tool | Purpose |
| --- | --- |
| `health_check` | Confirm that the BMP MCP server is running |
| `get_projects` | Fetch visible projects for the authenticated BMP user |
| `get_project_status` | Fetch project status summary |
| `get_tasks` | Fetch visible tasks for the authenticated BMP user |
| `get_tickets` | Fetch visible tickets for the authenticated BMP user |
| `get_users` | Fetch company users for the authenticated BMP user |

The MCP server forwards the bearer token to the BMP backend for authentication and authorization before returning any workspace data.

## Frontend Routes

### Public routes

| Route | Purpose |
| --- | --- |
| `/` | Redirect to the appropriate dashboard or login page |
| `/register` | Choose company creation or workspace joining |
| `/register/company` | Create a company and initial admin |
| `/register/join` | Submit an employee access request |
| `/login` | Sign in to an approved account |

### Admin routes

| Route | Purpose |
| --- | --- |
| `/admin/dashboard` | Admin dashboard |
| `/admin/ai-copilot` | AXIORA Copilot workspace |
| `/admin/users` | User management |
| `/admin/projects` | Project management |
| `/admin/customers` | Customer management |
| `/admin/tickets` | Ticket management |
| `/admin/messages` | Direct messaging |
| `/admin/finance/dashboard` | Finance dashboard |
| `/admin/finance/invoices` | Invoice management |
| `/admin/finance/payments` | Payment management |
| `/admin/finance/expenses` | Expense management |
| `/admin/finance/revenue` | Revenue management |
| `/admin/settings` | Account and appearance settings |
| `/admin/api-docs` | API documentation portal |

### Manager routes

| Route | Purpose |
| --- | --- |
| `/manager/dashboard` | Manager dashboard |
| `/manager/projects` | Project overview |
| `/manager/team-members` | Team directory |
| `/manager/tasks` | Task management |
| `/manager/tickets` | Ticket management |
| `/manager/reports` | Delivery and progress reports |
| `/manager/messages` | Direct messaging |
| `/manager/settings` | Settings |

### Employee routes

| Route | Purpose |
| --- | --- |
| `/employee/dashboard` | Employee dashboard |
| `/employee/tasks` | Assigned task management |
| `/employee/projects` | Read-only project overview |
| `/employee/tickets` | Ticket management |
| `/employee/time-tracking` | Time tracking page |
| `/employee/calendar` | Schedule and calendar workspace |
| `/employee/messages` | Direct messaging |
| `/employee/settings` | Settings |
| `/employee/profile` | Profile |

### Customer routes

| Route | Purpose |
| --- | --- |
| `/customer/dashboard` | Customer dashboard |
| `/customer/projects` | Customer projects |
| `/customer/tickets` | Support tickets |
| `/customer/messages` | Direct messaging |
| `/customer/invoices` | Invoice page |
| `/customer/documents` | Documents page |
| `/customer/settings` | Settings |

## Roles and Access

Supported roles:

- `admin`
- `manager`
- `employee`
- `customer`

Company registration creates the first approved account with the `admin` role.

Workspace join requests create a pending `employee` account by default. An admin can approve, reject, update, or assign roles to managed users. Only approved accounts can log in.

Access statuses:

- `pending`
- `approved`
- `rejected`

## API Reference

All REST API paths are mounted under `/api`. Protected endpoints require a valid JWT cookie or bearer token.

### Authentication and company access

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| `POST` | `/api/company` | Public | Create a company and initial admin |
| `POST` | `/api/register` | Public | Submit a workspace join request |
| `POST` | `/api/login` | Public | Sign in and create a session |
| `POST` | `/api/logout` | Authenticated | Clear the login cookie |
| `GET` | `/api/profile` | Authenticated | Get the current user profile |
| `GET` | `/api/getcompany/:adminId` | Admin | Get company information |
| `POST` | `/api/approve/:userId` | Admin | Approve a pending user |
| `POST` | `/api/reject/:userId` | Admin | Reject a pending user |

### Users and notifications

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/users` | Admin, manager, employee | List available company users |
| `POST` | `/api/users` | Admin | Create a managed user |
| `PATCH` | `/api/users/:userId` | Admin | Update user details or access |
| `PATCH` | `/api/users/:userId/role` | Admin, manager | Change a user role |
| `GET` | `/api/notifications` | Authenticated | Get recent notifications |
| `PATCH` | `/api/notifications/read` | Authenticated | Mark notifications as read |
| `GET` | `/api/activity/logs` | Authenticated | Get activity logs |

### Dashboards

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/admin` | Admin | Admin dashboard data |
| `GET` | `/api/status/card` | Admin | Dashboard summary cards |
| `GET` | `/api/status/project` | Admin | Project status summary |
| `GET` | `/api/manager` | Admin, manager | Manager dashboard data |
| `GET` | `/api/employee` | Admin, manager, employee | Employee dashboard data |
| `GET` | `/api/customer` | Authenticated | Customer dashboard data |

### Projects and tasks

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| `POST` | `/api/project` | Admin, manager | Create a project |
| `PATCH` | `/api/project/:projectId` | Admin, manager | Update a project |
| `DELETE` | `/api/project/:projectId` | Admin, manager | Delete a project |
| `GET` | `/api/get/project` | Authenticated | List visible projects |
| `POST` | `/api/:projectId/members` | Authenticated | Add a project member |
| `GET` | `/api/employees` | Admin, manager, employee | List company employees |
| `POST` | `/api/task/:projectId` | Admin, manager | Create a task |
| `GET` | `/api/tasks` | Admin, manager, employee | List visible tasks |
| `PATCH` | `/api/task/:taskId/status` | Admin, manager, employee | Update task status |
| `DELETE` | `/api/task/:taskId` | Admin, manager, employee | Delete a task |

### Tickets

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| `POST` | `/api/ticket/:projectId` | Authenticated | Create a ticket |
| `GET` | `/api/tickets` | Authenticated | List visible tickets |
| `POST` | `/api/update/ticket/:ticketId` | Authenticated | Update a ticket |
| `POST` | `/api/delete/ticket/:ticketId` | Authenticated | Delete a ticket |

Ticket statuses include `open`, `in_progress`, `in_review`, `resolved`, `closed`, and `escalated`. Priorities include `low`, `medium`, `high`, and `critical`.

### Messaging

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/messages/unread-counts` | Authenticated | Get unread message counts |
| `GET` | `/api/messages/:otherUserId` | Authenticated | Get conversation messages |
| `PATCH` | `/api/messages/:otherUserId/read` | Authenticated | Mark a conversation as read |

Messaging is also available over Socket.IO. Connect only after authentication and join the private `user:<userId>` room. Events include direct-message delivery and notification refresh events.

### Finance

Expense, revenue, invoice, payment, and manual payment endpoints are mounted under `/api`. The exact router definitions are in `Backend/src/routers/` and `Backend/src/docs/openapi.json`.

## Authentication and Security

The API accepts authentication from:

- the HTTP-only `token` cookie; or
- the `Authorization: Bearer <token>` header.

The Copilot MCP server also accepts the JWT through the `Authorization: Bearer <token>` header. It forwards the token to protected BMP backend routes and does not expose project data without backend authorization.

Security recommendations:

- Keep `JWT_SECRET` private and rotate it for production.
- Use HTTPS in production.
- Set `NODE_ENV=production` so authentication cookies are marked secure.
- Never commit real MongoDB credentials or JWT secrets.
- Restrict CORS origins explicitly for public deployments.
- Review Socket.IO origins and credentials with the deployed frontend domain.

## Testing

The repository includes `testing.md` with test scenarios for authentication, registration, role authorization, user management, projects, tickets, tasks, security, responsive UI, messaging, and end-to-end smoke tests, along with Playwright configuration in `BM_Frontend/BMS/playwright.config.js` and tests in `BM_Frontend/BMS/tests/`.

Before manual testing:

1. Start MongoDB.
2. Start the backend on port `4000`.
3. Start the frontend on port `5173`.
4. Create a company through `/register/company`.
5. Use `/register/join` to test pending employee access.
6. Approve or reject requests through admin user management.
7. Test messaging between approved users.

## API Documentation

The OpenAPI specification is stored at `Backend/src/docs/openapi.json`.

The frontend exposes the documentation portal at `/admin/api-docs` for admin users.
