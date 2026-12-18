# Catering Management Solution (CMS)

A production-ready **MERN Stack** enterprise application for **catering operations** — meal counting, waste management, nutrition tracking, delivery, menus, surveys, station ordering, QR systems, lounge screens, and analytics.

## Tech Stack

| Layer | Technologies |
|-------|-------------|
| **Frontend** | React 18, Vite, Tailwind CSS, Redux Toolkit, React Router, Axios, Recharts |
| **Backend** | Node.js, Express.js, MongoDB, Mongoose, JWT, bcrypt |
| **Auth** | JWT Authentication + Role-Based Access Control (RBAC) |
| **Real-time** | REST API polling (serverless-compatible — no WebSockets) |

## Project Structure

```
project-root/
├── backend/          # Express API server
│   └── definitions/  # JSON configuration & master data
├── frontend/         # React + Vite SPA
└── README.md
```

## Prerequisites

- **Node.js** 18+
- **MongoDB** (local or [MongoDB Atlas](https://www.mongodb.com/atlas))

## Quick Start

### 1. Backend Setup

```bash
cd backend
cp .env.example .env
# Edit .env — set MONGODB_URI and JWT_SECRET
npm install
npm run seed    # Load sample data
npm run dev     # Starts on http://localhost:5000
```

### 2. Frontend Setup

```bash
cd frontend
cp .env.example .env
npm install
npm run dev     # Starts on http://localhost:5173
```

### 3. Login

Open http://localhost:5173 and sign in with:

| Email | Role | Password |
|-------|------|----------|
| admin@fsmp.com | Super Admin | admin123 |
| catering@fsmp.com | Catering Manager | admin123 |
| kitchen@fsmp.com | Kitchen Manager | admin123 |
| nutrition@fsmp.com | Nutritionist | admin123 |
| employee@fsmp.com | Employee | admin123 |
| driver@fsmp.com | Delivery Staff | admin123 |

## Modules

| # | Module | Description |
|---|--------|-------------|
| 1 | **Meal Count Dashboard** | RFID card scans, breakfast/lunch counts, department stats |
| 2 | **WINNOW Waste** | Waste recording, categorization, cost analysis |
| 3 | **Nutritics** | Ingredients, recipes, nutritional calculations |
| 4 | **Smart Delivery** | Orders, tracking (5s polling), driver management |
| 5 | **Digital Menus** | Menu CRUD, scheduling, dietary labels |
| 6 | **Surveys** | Templates, feedback, NPS, analytics |
| 7 | **Station Ordering** | Live queue system (5s polling) |
| 8 | **QR Pickup** | QR generation, scan ordering, pickup history |
| 9 | **QR Menu Display** | Dynamic daily menus (30s polling) |
| 10 | **Allergy & Nutrition** | Allergen warnings, nutrition facts |
| 11 | **Lounge Screens** | Content playlists, rotation (30s polling) |

## Definitions Folder

Configuration lives in `backend/definitions/` and is served directly by the API:

- `GET /api/config` — project config (name, theme, modules)
- `GET /api/definitions` — all master data combined
- `GET /api/definitions/:file` — single JSON file (e.g. `permissions.json`)

Files in `backend/definitions/`:

- `project.config.json` — Project name, theme, timezone, languages
- `user-roles.json` — 9 system roles
- `permissions.json` — RBAC permissions per role
- `menu-types.json` — Categories, dietary labels
- `food-allergens.json` — Standard allergens
- `nutritional-standards.json` — Daily values, thresholds
- `survey-templates.json` — Reusable survey templates
- `system-settings.json` — Order statuses, waste categories, polling intervals

## API Documentation

See [backend/API.md](backend/API.md) for full endpoint reference.

Base URL: `http://localhost:5000/api`

## Architecture

### Backend (Enterprise Pattern)

```
backend/
├── definitions/    # JSON configuration & master data
├── src/
│   ├── config/     # Database, definitions loader
├── controllers/    # HTTP request handlers
├── services/       # Business logic
├── repositories/   # Data access layer
├── models/         # Mongoose schemas
├── routes/         # API routes
├── middleware/     # Auth, validation, audit, errors
├── validators/     # express-validator rules
├── utils/          # JWT, pagination, audit logger
└── seeds/          # Database seed script
```

### Frontend

```
frontend/src/
├── components/     # Reusable UI (Layout, DataTable, Charts, etc.)
├── pages/          # Module pages & dashboards
├── store/          # Redux Toolkit slices
├── services/       # Axios API client
└── hooks/          # useAuth, usePolling
```

## Deployment

**Recommended:** Frontend on **Vercel**, backend on **Render**, database on **MongoDB Atlas**.

Step-by-step backend deploy: **[backend/DEPLOY-RENDER.md](backend/DEPLOY-RENDER.md)**

This app uses **REST + polling** (no WebSockets). Express + Mongoose need a long-running Node process — **do not deploy the backend to Vercel serverless**.

| Component | Platform |
|-----------|----------|
| Frontend | Vercel |
| Backend | Render (or Railway) |
| Database | MongoDB Atlas |

### Environment Variables

**Backend** (`backend/.env`):
```
MONGODB_URI=mongodb+srv://...
JWT_SECRET=your-secret-key
FRONTEND_URL=https://your-app.vercel.app
PORT=5000
```

**Frontend** (`frontend/.env`):
```
VITE_API_URL=https://your-api.onrender.com/api
```

### Polling Intervals

| Feature | Interval |
|---------|----------|
| Delivery tracking | 5 seconds |
| Station queue | 5 seconds |
| Notifications | 15 seconds |
| Meal count dashboard | 10 seconds |
| Lounge screens / QR menu | 30 seconds |

## Features

- JWT Authentication (login, logout, forgot/reset/change password)
- Role-Based Access Control with 9 roles and 50+ permissions
- Pagination, filtering, sorting, search on all list APIs
- Audit logs and activity logs
- Notification center (in-app, email placeholder, FCM placeholder)
- Analytics dashboards with Recharts
- Export reports (PDF/Excel/CSV placeholder)
- Responsive UI (desktop, tablet, mobile)
- Seed data for immediate testing

## License

MIT
