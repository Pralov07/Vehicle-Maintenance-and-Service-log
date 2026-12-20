# AutoLog - Vehicle Maintenance & Service Log

Owners, garages and admins share one clear service history for every vehicle.
React + Vite + Tailwind CSS (frontend) and Node + Express + PostgreSQL (backend).

## Run it

```bash
# 1. Backend (PostgreSQL must be running)
cd backend
cp .env.example .env        # fill in DB_PASSWORD and JWT_SECRET
npm install
npm run dev                 # http://localhost:8000

# 2. Frontend
cd frontend
npm install
npm run dev                 # http://localhost:5173  (proxies /api to the backend)
```

## Logins

There is no "account type" switch. Everyone signs in on the same page and the role comes from the account.

| Role | Email | Password | How it is created |
| --- | --- | --- | --- |
| **Admin (fixed)** | `admin@autolog.com` | `Admin@12345` | Created by the server on every start. Change it with `ADMIN_EMAIL` / `ADMIN_PASSWORD` in `backend/.env`. |
| **Garage (fixed)** | `garage@autolog.com` | `Garage@12345` | Created by the server on every start (shop "Himal Auto Works"). Change it with `GARAGE_EMAIL` / `GARAGE_PASSWORD` / `GARAGE_SHOP_NAME` in `backend/.env`. |
| Owner | any email | chosen at sign-up | Owners register on `/register`. |
| Owner (demo) | `owner@demo.com` | `Owner@1234` | Seeded on a new database, with sample vehicles, logs and reminders. |

Only owner accounts can be registered. The API rejects garage and admin sign-ups.

## Pages

- **Public:** Landing (hero with the mechanic illustration card), Login, Register (owners only, with Terms checkbox), Terms, 404
- **Owner dashboard (3 tabs):**
  - *My Garage* - Digital Garage Hub (vehicles), Reminders & Repair Status, Financial Dashboard
  - *Service Log* - entries of the active vehicle, plus Search & Filter across all vehicles
  - *Export & Print* - choose vehicle and dates, download CSV or print
- **Garage:** Dashboard, Job Board
- **Admin:** Dashboard, Users, Service Categories
- **403** page when a role opens a page it may not use

## CRUD by role

| Role | Feature | Create | Read | Update | Delete |
| --- | --- | --- | --- | --- | --- |
| Owner | Vehicles (My Garage) | add vehicle | tiles | update mileage & details | remove vehicle |
| Owner | Service Log | add entry | table, search, filters | edit entry | delete entry |
| Owner | Reminders | add reminder | table (due soon / overdue) | mark done and log it | dismiss |
| Garage | Job cards | new job card | board by status | edit, move to next status | void job |
| Admin | Users | - | list, search | suspend / activate | delete user |
| Admin | Categories | add | list | rename | delete |

## RBAC

| Area | Owner | Garage | Admin |
| --- | :-: | :-: | :-: |
| `/dashboard` (owner is sent to `/owner/garage`) | yes | yes | yes |
| `/owner/*` | yes | 403 | 403 |
| `/garage/*` | 403 | yes | 403 |
| `/admin/*` | 403 | 403 | yes |

The frontend (`routes/RoleRoute.jsx`, role-based menus) shows a 403 page. The backend
(`authorize()` in `middleware/auth.js`) enforces the same rule on every API route:
401 when not logged in, 403 for the wrong role.

## Validation

- Email format; password 8-72 characters with a letter and a number; name 2-100 characters; passwords must match; Terms must be accepted.
- Vehicles, service entries, jobs, reminders, categories and the export date range are validated in the browser (`utils/validators.js`) and again on the server (`utils/validator.js`).

## Folder structure

```
backend/
  server.js
  src/
    config/        db.js, initDb.js (tables, seed data, fixed admin)
    controllers/   auth, owner, garage, admin
    data/          seedData.js
    middleware/    auth.js (protect, authorize), errorHandler, logger, notFound
    models/        SQL queries, one file per table
    routes/        authRoutes, ownerRoutes, garageRoutes, adminRoutes
    utils/         validator.js, token.js, AppError.js, format.js
frontend/src/
  api/             client.js + auth, owner, garage, admin
  context/         AuthContext.jsx, OwnerContext.jsx
  hooks/           useAuth, useOwner, useDebounce
  routes/          ProtectedRoute, GuestRoute, RoleRoute
  utils/           validators.js, format.js
  pages/           public pages, Dashboard, Forbidden, NotFound
    owner/         OwnerLayout, MyGaragePage, ServiceLogsPage, ExportPage
    garage/        JobsPage
    admin/         UsersPage, CategoriesPage
  components/
    auth/ landing/ layout/ ui/                shared building blocks
    vehicles/ logs/ reminders/ dashboard/     owner dashboard parts
    jobs/ admin/                              garage and admin forms
```
