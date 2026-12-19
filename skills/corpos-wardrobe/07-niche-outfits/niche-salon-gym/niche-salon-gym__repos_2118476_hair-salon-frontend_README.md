/* SOURCE: genome-vault/niche-salon-gym/repos/2118476_hair-salon-frontend/README.md */
# Hair Salon Booking System — Frontend (Professional V2)

A modern, responsive React frontend for a premium London hair salon booking platform. Built with React 18, TypeScript, Vite, Tailwind CSS, and TanStack Query.

## Tech Stack

- **Framework**: React 18.3 + TypeScript (strict)
- **Build Tool**: Vite 5
- **Routing**: React Router v6
- **State Management**: TanStack Query (React Query) + React Context
- **Styling**: Tailwind CSS v3
- **Forms**: React Hook Form + Zod
- **Icons**: Lucide React
- **HTTP**: Axios with JWT interceptors

## Features

### Customer Experience
- 🏠 **Landing Page** — Hero section, featured services & stylists
- 💇 **Services Catalog** — Browse services with category filters
- 👩‍🎨 **Stylist Directory** — Profile cards with specializations
- 📅 **4-Step Booking Flow** — Service → Stylist → Date/Time → Confirm
- 👤 **Customer Dashboard** — Upcoming bookings, history, profile
- 🔐 **Auth** — Registration, login, password reset

### Admin Dashboard
- 📊 **Statistics** — Total bookings, users, services, stylists
- 📋 **Booking Management** — View, reschedule, cancel all appointments
- 👥 **User Management** — Role assignment (USER → MODERATOR → ADMIN)
- 💼 **Service Management** — CRUD for salon services
- 👩‍🎨 **Stylist Management** — CRUD for staff profiles

### Design System
- 🎨 Premium London palette — ink black, warm ivory, bronze, deep burgundy, muted sage (Tailwind tokens) with an editorial serif (Fraunces) for headings
- 🔌 API client aligned to the backend contract (raw DTOs, correct endpoints, flat login mapping)
- 📱 Fully responsive (mobile-first)
- ♿ Accessible (ARIA labels, keyboard navigation, focus states)
- ⏳ Skeleton loaders & empty states
- 🔔 Toast notifications

## Pages & Routes

| Route | Page | Access |
|-------|------|--------|
| `/` | Home | Public |
| `/discover` | Discover salons (search) | Public |
| `/salons/:id` | Salon profile (services, reviews, policies) | Public |
| `/services` | Services | Public |
| `/stylists` | Stylists | Public |
| `/booking` | Booking Flow | Authenticated |
| `/business` | My businesses | Authenticated |
| `/business/new` | Onboard a business | Authenticated |
| `/business/:businessId/*` | **Business dashboard** — overview, calendar, services, staff, schedules, locations, customers, waitlist, reviews, portfolio, payments, reports, settings | Business members |
| `/platform` | Platform administration | ADMIN, MODERATOR |
| `/login` | Login | Public |
| `/register` | Register | Public |
| `/forgot-password` | Forgot Password | Public |
| `/reset-password` | Reset Password | Public |
| `/dashboard` | Customer Dashboard | USER |
| `/admin` | Admin Dashboard | ADMIN, MODERATOR |
| `*` | 404 Not Found | Public |

## Testing

- **Unit / component**: Vitest + React Testing Library — `npm run test` (validators, UI components, API contract).
- **End-to-end**: Playwright — `npx playwright install chromium` then `npm run e2e` against a running stack (frontend on :3000 + backend + DB).
- **Lint / build**: `npm run lint` (0 warnings) and `npm run build` (tsc + vite).

The business dashboard connects every screen to a real backend endpoint (see `src/api/businessAdmin.ts`).

## Local Development

### Prerequisites
- Node.js 20+
- Backend API running (see backend README)

### Setup

```bash
# Install dependencies
npm install

# Create environment file
cp .env.example .env
# Edit .env: VITE_API_URL=http://localhost:8080

# Start dev server
npm run dev
```

The dev server will start at `http://localhost:5173`.

### Build for Production

```bash
npm run build
```

Output 