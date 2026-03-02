# Fanan - Art Community Platform

## Overview

Fanan is a social platform for artists and art enthusiasts. It lets users:
- Browse and post artwork in an explore feed (masonry layout)
- Like and comment on posts
- Search for artists
- Request and manage art commissions (with messaging per commission)
- Manage their own profile (toggle artist mode, set commission pricing, update bio)
- Every user has a unique `@handle` (username); profiles accessible at `/{username}` URL

Unauthenticated users see a landing/auth page and are redirected to login via Replit Auth.

---

## User Preferences

Preferred communication style: Simple, everyday language.

---

## System Architecture

### Full-Stack Structure
- **Monorepo** with three top-level folders: `client/` (React frontend), `server/` (Express backend), `shared/` (types, schema, route definitions shared between both)
- TypeScript throughout; `tsconfig.json` covers all three areas with path aliases (`@/` → `client/src`, `@shared/` → `shared/`)

### Frontend
- **React + Vite** SPA
- **Routing**: `wouter` (lightweight client-side router)
- **State/Data Fetching**: TanStack Query (React Query v5) — all server state goes through query hooks in `client/src/hooks/`
- **Forms**: `react-hook-form` + `zod` via `@hookform/resolvers`
- **UI Components**: shadcn/ui (New York style) built on Radix UI primitives, styled with Tailwind CSS
- **Design Tokens**: CSS custom properties in `index.css`; creamy/warm light mode + rich dark mode; vibrant orange primary color
- **Fonts**: DM Sans (body), Outfit (display/headings)
- **Layout**: Responsive — sidebar + topbar on desktop (≥768px), bottom navigation bar on mobile

### Backend
- **Express.js** HTTP server (`server/index.ts` → `server/routes.ts`)
- **Storage layer**: `server/storage.ts` exports a `DatabaseStorage` class implementing `IStorage` interface — all DB operations go here
- **Build**: Development uses `tsx` (direct TypeScript execution); production bundles server with `esbuild` and client with Vite (`script/build.ts`)

### Database
- **PostgreSQL** via `drizzle-orm` (node-postgres driver)
- **Schema** defined in `shared/schema.ts`:
  - `sessions` — express-session store (required for Replit Auth)
  - `users` — profiles, artist flag, commission pricing, bio, profile image
  - `posts` — artwork posts with image URL, like/comment counts
  - `likes` — join table for user ↔ post likes
  - `postComments` — comments on posts
  - `commissions` — commission requests with full workflow fields: type, deadline, usageRights, revisions, stage (sketch/lineart/color/final), paymentStatus (unpaid/in_escrow/released), deliveryUrl, quotedPrice. Status: `pending → accepted → completed/rejected`
  - `messages` — per-commission chat messages with optional image attachments
- **Migrations**: Drizzle Kit (`drizzle.config.ts`), schema pushed with `npm run db:push`
- **Session store**: `connect-pg-simple` writes sessions to the `sessions` table

### Authentication
- **Replit Auth** (OpenID Connect / OIDC) via `passport` + `openid-client`
- Implementation lives in `server/replit_integrations/auth/`
  - `replitAuth.ts` — OIDC discovery (memoized), session setup, passport strategy, token refresh
  - `storage.ts` — `AuthStorage` class: `getUser` / `upsertUser` (upsert on login)
  - `routes.ts` — `/api/auth/user` endpoint
- Sessions stored in PostgreSQL; cookie is `httpOnly` + `secure`, 1-week TTL
- Frontend login: redirect to `/api/login`; logout: redirect to `/api/logout`
- Protected routes use `isAuthenticated` middleware; frontend uses `useAuth()` hook which fetches `/api/auth/user`

### API Design
- Route definitions (paths, HTTP methods, Zod schemas for input/output) are centralized in `shared/routes.ts` — consumed by both frontend hooks and backend route handlers
- REST conventions: GET for reads, POST for creates, PATCH for updates
- Optimistic updates used for like toggling on the frontend
- Per-user like state: `GET /api/posts` returns `hasLiked` per post for the authenticated user (via `getUserLikedPostIds`); passport session populates `req.user` on all routes globally

---

## External Dependencies

| Dependency | Purpose |
|---|---|
| **PostgreSQL** | Primary database (requires `DATABASE_URL` env var) |
| **Replit Auth (OIDC)** | User authentication — requires `REPL_ID`, `ISSUER_URL` (`https://replit.com/oidc`), `SESSION_SECRET` env vars |
| **drizzle-orm** | ORM + query builder for PostgreSQL |
| **drizzle-kit** | Schema migration tooling |
| **connect-pg-simple** | PostgreSQL-backed express-session store |
| **passport + openid-client** | OIDC authentication flow |
| **TanStack Query** | Client-side server state management |
| **Radix UI / shadcn/ui** | Accessible headless UI primitives |
| **Tailwind CSS** | Utility-first styling |
| **wouter** | Lightweight React router |
| **react-hook-form + zod** | Form handling and validation |
| **date-fns** | Date formatting |
| **lucide-react** | Icon library |
| **Vite** | Frontend build tool + dev server |
| **esbuild** | Server production bundler |
| **Google Fonts** | DM Sans, Outfit, Fira Code, Geist Mono (loaded via `<link>` in `index.html`) |

### Required Environment Variables
- `DATABASE_URL` — PostgreSQL connection string
- `SESSION_SECRET` — Secret for signing session cookies
- `REPL_ID` — Replit app identifier (used by OIDC client)
- `ISSUER_URL` — OIDC issuer (defaults to `https://replit.com/oidc`)