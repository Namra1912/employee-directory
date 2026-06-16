# Employee Directory Management System

A full-stack Employee Directory Management System built with React.js, Node.js, Express.js, and PostgreSQL.

---

## Tech Stack

| Layer      | Technology                           |
|------------|--------------------------------------|
| Frontend   | React.js 18, Plain CSS               |
| Backend    | Node.js, Express.js                  |
| Database   | PostgreSQL (pg npm package)           |
| HTTP Client| Axios                                |
| Validation | express-validator (backend) + custom JS (frontend) |

---

## Folder Structure

```
employee-directory/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   └── employeeController.js
│   ├── middleware/
│   │   └── validate.js
│   ├── migrations/
│   │   └── schema.sql
│   ├── routes/
│   │   └── employees.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   ├── ConfirmDialog.jsx
    │   │   ├── EmployeeForm.jsx
    │   │   ├── EmployeeTable.jsx
    │   │   └── Pagination.jsx
    │   ├── hooks/
    │   │   └── useToast.js
    │   ├── pages/
    │   │   └── EmployeeDirectory.jsx
    │   ├── services/
    │   │   └── employeeService.js
    │   ├── styles/
    │   │   └── global.css
    │   ├── App.js
    │   └── index.js
    ├── .env.example
    └── package.json
```

---

## Prerequisites

Before starting, make sure the following are installed on your system:

- **Node.js** 18+ — [Download](https://nodejs.org/) (run `node -v` in terminal to check)
- **npm** — Comes bundled with Node.js (run `npm -v` to check)
- **PostgreSQL** 14+ — [Download](https://www.postgresql.org/download/)
- **Git** — [Download](https://git-scm.com/downloads) (run `git --version` to check)

---

## Quick Start (TL;DR)

If you're experienced, here's the short version:

```bash
git clone https://github.com/<your-username>/employee-directory.git
cd employee-directory

# 1. Create PostgreSQL DB and run schema
#    (use psql, pgAdmin, or any SQL client)
#    CREATE DATABASE employee_directory;
#    Then run: backend/migrations/schema.sql

# 2. Backend
cd backend
copy .env.example .env        # Windows
# cp .env.example .env        # Mac/Linux
# Edit .env → set DB_PASSWORD to your PostgreSQL password
npm install
npm run dev

# 3. Frontend (in a NEW terminal)
cd frontend
copy .env.example .env        # Windows
# cp .env.example .env        # Mac/Linux
npm install
npm start
```

Open **http://localhost:3000** in your browser.

---

## Detailed Setup (Step by Step)

### Step 1: Clone the Repository

```bash
git clone https://github.com/<your-username>/employee-directory.git
cd employee-directory
```

### Step 2: Verify PostgreSQL is Running

PostgreSQL must be running as a service on your machine before you proceed.

**On Windows:**
1. Press `Win + R`, type `services.msc`, press Enter
2. Scroll down and look for a service named `postgresql-x64-XX` (e.g., `postgresql-x64-18`)
3. Make sure its Status says **Running**. If not, right-click → Start

**On Mac:**
```bash
brew services list | grep postgresql
# Should show "started". If not: brew services start postgresql
```

**On Linux:**
```bash
sudo systemctl status postgresql
# Should show "active (running)". If not: sudo systemctl start postgresql
```

### Step 3: Create the Database

You can use **pgAdmin** (GUI) or **psql** (command line).

**Option A — Using pgAdmin (easiest for beginners):**
1. Open pgAdmin from your Start Menu
2. Connect to your local server (password is what you set during PostgreSQL installation)
3. Right-click **Databases** → **Create** → **Database**
4. Name: `employee_directory` → Click **Save**
5. Right-click on `employee_directory` → **Query Tool**
6. Click the **Open File** icon (folder) → Navigate to `backend/migrations/schema.sql` → Open
7. Click the **Execute/Play** button (▶) to run the SQL
8. You should see: "Query returned successfully" — this creates the table and inserts 15 sample employees

**Option B — Using psql (command line):**

```bash
# Windows (adjust path to your PostgreSQL version):
& "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres

# Mac/Linux:
psql -U postgres
```

Then run these SQL commands:
```sql
CREATE DATABASE employee_directory;
\q
```

Now load the schema:
```bash
# Windows:
& "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -d employee_directory -f backend/migrations/schema.sql

# Mac/Linux:
psql -U postgres -d employee_directory -f backend/migrations/schema.sql
```

This creates the `employees` table, 4 indexes, an auto-update trigger, and inserts 15 seed employees.

### Step 4: Configure Backend Environment

```bash
cd backend
```

**Copy the example env file:**
```bash
# Windows (Command Prompt or PowerShell):
copy .env.example .env

# Mac/Linux:
cp .env.example .env
```

**Edit `backend/.env`** and set `DB_PASSWORD` to your actual PostgreSQL password:
```env
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your_actual_password_here    ← CHANGE THIS
DB_NAME=employee_directory
NODE_ENV=development
CLIENT_URL=http://localhost:3000
```

> **Important:** The password must match the password you set when you installed PostgreSQL. If you don't remember it, you can reset it via pgAdmin.

### Step 5: Install Backend Dependencies and Start

```bash
# Make sure you're inside the backend/ folder
npm install
npm run dev
```

**Expected output (success):**
```
Server → http://localhost:5000
✅ PostgreSQL connected
```

**If you see errors instead:**
| Error | What It Means | Fix |
|-------|---------------|-----|
| `password authentication failed` | Wrong password in `.env` | Edit `DB_PASSWORD` in `backend/.env` |
| `database "employee_directory" does not exist` | DB not created | Go back to Step 3 |
| `EADDRINUSE: port 5000` | Port 5000 is already in use | Kill the process using port 5000 or change `PORT` in `.env` |
| `Cannot find module 'express'` | Dependencies not installed | Run `npm install` in `backend/` |

### Step 6: Configure and Start Frontend

**Open a new/second terminal** (keep the backend running in the first one).

```bash
cd frontend
```

**Copy the example env file:**
```bash
# Windows:
copy .env.example .env

# Mac/Linux:
cp .env.example .env
```

> The default value `REACT_APP_API_URL=http://localhost:5000/api` is correct for local development — no changes needed.

**Install dependencies and start:**
```bash
npm install
npm start
```

**Expected output (success):**
```
Compiled successfully!

You can now view employee-directory-frontend in the browser.

  Local:            http://localhost:3000
  On Your Network:  http://192.168.x.x:3000
```

Your browser should automatically open to **http://localhost:3000** showing the Employee Directory with 15 preloaded employees.

### Step 7: Verify Everything Works

Once both servers are running, test these in your browser:

| What to Test | How |
|-------------|-----|
| Health Check | Visit http://localhost:5000/api/health — should show `{"success": true}` |
| Frontend | Visit http://localhost:3000 — should show the Employee Directory with data |
| Add Employee | Click "+ Add Employee" button, fill the form, submit |
| Edit | Click "Edit" on any row, change a field, save |
| Delete | Click "Delete" on any row, confirm — employee gets deactivated (soft delete) |
| Search | Type a name in the search box — results filter in real-time |
| Filter | Select a department from the dropdown |
| Sort | Click on "Name" or "Joining Date" column headers |
| Pagination | Navigate between pages using the pagination controls |

### Stopping the Servers

- Press `Ctrl + C` in each terminal to stop the backend and frontend servers
- The database data is preserved — you don't need to re-run the schema next time

### Restarting After Shutdown

You only need to repeat Steps 5 and 6 (no need to recreate the database):

```bash
# Terminal 1 — Backend
cd backend
npm run dev

# Terminal 2 — Frontend
cd frontend
npm start
```

---

## Environment Variables

### Backend (`backend/.env`)

| Variable      | Description                   | Default                   |
|---------------|-------------------------------|---------------------------|
| `PORT`        | Server port                   | `5000`                    |
| `DB_HOST`     | PostgreSQL host               | `localhost`               |
| `DB_PORT`     | PostgreSQL port               | `5432`                    |
| `DB_USER`     | PostgreSQL username           | `postgres`                |
| `DB_PASSWORD` | PostgreSQL password           | `admin`                   |
| `DB_NAME`     | Database name                 | `employee_directory`      |
| `NODE_ENV`    | Environment                   | `development`             |
| `CLIENT_URL`  | Frontend URL (for CORS)       | `http://localhost:3000`   |

### Frontend (`frontend/.env`)

| Variable            | Description       | Default                       |
|---------------------|-------------------|-------------------------------|
| `REACT_APP_API_URL` | Backend API URL   | `http://localhost:5000/api`   |

---

## API Reference

| Method   | Endpoint                          | Description                        | Query Params                                       |
|----------|-----------------------------------|------------------------------------|---------------------------------------------------|
| `GET`    | `/api/health`                     | Health check                       | —                                                  |
| `GET`    | `/api/employees`                  | List all active employees          | `page`, `limit`, `search`, `department`, `sortBy`, `sortOrder` |
| `GET`    | `/api/employees/:id`              | Get employee by ID                 | —                                                  |
| `POST`   | `/api/employees`                  | Create a new employee              | —                                                  |
| `PUT`    | `/api/employees/:id`              | Update an existing employee        | —                                                  |
| `DELETE` | `/api/employees/:id`              | Soft delete (set Inactive)         | —                                                  |
| `GET`    | `/api/employees/check-email`      | Check email uniqueness             | `email`, `excludeId`                               |

### Response Format

**Success:**
```json
{
  "success": true,
  "message": "...",
  "data": {},
  "pagination": {
    "total": 15,
    "page": 1,
    "limit": 10,
    "totalPages": 2
  }
}
```

**Error:**
```json
{
  "success": false,
  "message": "...",
  "errors": {},
  "field": "fieldname"
}
```

---

## Features Implemented

- [x] Full CRUD operations for employees
- [x] Soft delete (status set to Inactive, never hard delete)
- [x] Server-side pagination with customizable limit
- [x] Search employees by name (debounced, case-insensitive)
- [x] Filter by department
- [x] Sort by Name or Joining Date (ASC/DESC)
- [x] Client-side + server-side validation
- [x] Unique email check (real-time via API)
- [x] Avatar with initials and color based on name
- [x] Department color-coded pills
- [x] Status badges (Active/Inactive)
- [x] Modal form for Add/Edit with field-level errors
- [x] Confirm dialog before delete
- [x] Toast notifications (auto-dismiss after 3.5s)
- [x] Responsive design (mobile-friendly)
- [x] Stats cards (Active Employees, Departments, Total Pages, Records per Page)
- [x] Pagination with ellipsis logic
- [x] Clear filters button
- [x] Loading states and empty states

---

## Database Schema

```sql
CREATE TABLE employees (
  id           SERIAL PRIMARY KEY,
  name         VARCHAR(100)  NOT NULL,
  email        VARCHAR(150)  NOT NULL UNIQUE,
  department   VARCHAR(50)   NOT NULL
               CHECK (department IN ('Engineering','HR','Sales','Finance','Operations')),
  joining_date DATE          NOT NULL,
  status       VARCHAR(10)   NOT NULL DEFAULT 'Active'
               CHECK (status IN ('Active','Inactive')),
  created_at   TIMESTAMPTZ   DEFAULT CURRENT_TIMESTAMP,
  updated_at   TIMESTAMPTZ   DEFAULT CURRENT_TIMESTAMP
);
```

### Indexes
- `idx_employees_email` — Fast email lookup
- `idx_employees_department` — Fast department filtering
- `idx_employees_status` — Fast status filtering
- `idx_employees_name` — Fast name search

### Trigger
- `update_employees_updated_at` — Automatically sets `updated_at` to `CURRENT_TIMESTAMP` before every UPDATE.

---

## Validation Rules

| Field         | Rules                                                                 |
|---------------|-----------------------------------------------------------------------|
| `name`        | Required · Min 2 chars · Max 100 chars                                |
| `email`       | Required · Valid email format · Unique in DB                          |
| `department`  | Required · Must be: Engineering, HR, Sales, Finance, or Operations    |
| `joining_date`| Required · Cannot be a future date                                    |
| `status`      | Optional on create (defaults to Active) · Must be Active or Inactive  |

---

## Common Errors and Fixes

| Error                                          | Cause                                    | Fix                                                       |
|------------------------------------------------|------------------------------------------|------------------------------------------------------------|
| `❌ DB error: ...`                             | PostgreSQL not running or wrong config   | Start PostgreSQL service, check `.env` credentials         |
| `ECONNREFUSED 127.0.0.1:5000`                 | Backend not running                      | Run `npm run dev` in the `backend/` directory              |
| `relation "employees" does not exist`          | Schema not applied                       | Run `schema.sql` against the database                     |
| `Email already exists`                         | Duplicate email in database              | Use a different email address                              |
| `Joining date cannot be a future date`         | Date is after today                      | Select today's date or earlier                             |
| `Validation failed`                            | Missing or invalid fields                | Check all required fields are filled correctly             |
| `CORS error in browser`                        | CLIENT_URL mismatch                      | Set `CLIENT_URL=http://localhost:3000` in backend `.env`   |
| `Module not found`                             | Dependencies not installed               | Run `npm install` in both `backend/` and `frontend/`       |

---

## Assumptions

1. **PostgreSQL** is used as the database. The project uses the `pg` npm package directly — no ORM (Sequelize, Prisma, etc.) is used.
2. **Soft Delete Only** — The DELETE endpoint never removes rows from the database. It sets `status = 'Inactive'` on the employee record. The listing API only shows `Active` employees.
3. **5 Fixed Departments** — Engineering, HR, Sales, Finance, and Operations. These are enforced via a `CHECK` constraint in the database and validated on both frontend and backend.
4. **Sorting is restricted** to `name` and `joining_date` columns only. Any other sort column defaults to `name` (server-side whitelist prevents SQL injection).
5. **Email uniqueness** is case-insensitive and checked in real-time via a dedicated `/check-email` API endpoint before form submission.
6. **Server-side pagination** — 10 records per page. The frontend does not load all records at once.
7. **Dual validation** — All fields are validated on the frontend (custom JS) before submitting AND on the backend (express-validator middleware) before touching the database.
8. **No authentication/authorization** — This is an internal directory tool, so no login system is implemented.
9. **Plain CSS only** — No CSS frameworks (Tailwind, Bootstrap) or component libraries (MUI, Ant Design) are used.
10. **Date handling** — Joining date cannot be set to a future date. This is enforced on both frontend and backend.

---

## License

MIT
