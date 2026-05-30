# LocalConnect — Enterprise UI

React 18 + TypeScript + Vite frontend for the **LocalConnect** service marketplace platform.

## Stack

| Layer | Technology |
|---|---|
| Framework | React 18 + TypeScript |
| Build | Vite 5 |
| Styling | Tailwind CSS |
| State | Zustand (persisted auth) |
| Data fetching | TanStack Query v5 |
| Routing | React Router v6 |
| HTTP | Axios |
| E2E Tests | Playwright |
| Component lib | `packages/core-ui` (local workspace) |

## Monorepo structure

```
local-connect-ui/
├── packages/
│   └── core-ui/          Base component library (Button, Input, Card, Table…)
└── apps/
    └── dashboard/        Main enterprise app
        ├── src/
        │   ├── api/      API modules for all 6 backend domains
        │   ├── store/    Zustand auth store
        │   ├── types/    TypeScript DTOs
        │   ├── components/ Layout, Sidebar, TopBar, ProtectedRoute
        │   └── pages/    All feature pages
        └── e2e/          Playwright end-to-end tests
```

## Backend

The app connects to the deployed backend at:

```
https://local-connect-51ml.onrender.com/localconnect
```

To point to a different backend, create `apps/dashboard/.env`:

```env
VITE_API_BASE_URL=https://your-backend.onrender.com/localconnect
```

## Getting started

```bash
# Install all workspace deps
npm install

# Start dev server (http://localhost:5173)
npm run dev

# Production build
npm run build

# Preview production build locally
npm run preview
```

## End-to-end tests

E2E tests use **API route interception** (no running backend needed):

```bash
# Starts dev server automatically, then runs all Playwright tests
npm run test:e2e
```

Test suites:

| File | Coverage |
|---|---|
| `auth.spec.ts` | Login, register, redirects, forgot/reset password |
| `services.spec.ts` | Browse, search, filter, book modal |
| `bookings.spec.ts` | List, status badges, cancel flow, pay flow |
| `providers.spec.ts` | List, search, navigate to profile |
| `admin.spec.ts` | All-bookings table, user mgmt, role guard |

## Backend CORS setup

The backend (`SpringSecurity.java`) is configured to read allowed origins from the `CORS_ALLOWED_ORIGINS` environment variable (comma-separated). Set this on **Render → Environment** to include your deployed frontend URL:

```
CORS_ALLOWED_ORIGINS=https://your-vercel-app.vercel.app,https://yourcustomdomain.com
```

If no env var is set, the backend defaults to allowing `localhost:5173`, `localhost:3000`, and `localhost:4173`.

## Pages & features

| Route | Feature |
|---|---|
| `/login` | Email/password login |
| `/register` | Sign up (USER or PROVIDER) |
| `/forgot-password` | Request OTP via email |
| `/reset-password` | Submit OTP + new password |
| `/dashboard` | Stats overview, recent bookings, category breakdown |
| `/services` | Browse all services, filter by category/search, book |
| `/services/create` | Create service + AI description (Gemini) |
| `/bookings` | My bookings + Provider bookings (tabs), cancel, pay |
| `/bookings/:id` | Booking detail with visual timeline |
| `/providers` | Browse all providers, search by name/city |
| `/providers/:id` | Provider profile, services, ratings, book |
| `/profile` | Edit details, change password, promote to Provider |
| `/admin` | All bookings, user management, role updates |
