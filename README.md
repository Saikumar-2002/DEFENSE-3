# Bharat Defence — Unified Indian Defence Forces Management System

An enterprise-grade, portfolio-level full-stack web application unifying publicly available informational portals and a centralized RBAC administration console for all three branches of the Indian Armed Forces:

1. **Indian Army** (`/army`) — Military olive green, charcoal & muted gold
2. **Indian Navy** (`/navy`) — Deep ocean blue, midnight blue & metallic silver
3. **Indian Air Force** (`/air-force`) — Air force blue, sky blue & graphite

> **Disclaimer:** This is a **fictional, public-facing administrative and informational demonstration platform**. It contains **no classified information**, **no operational military data**, **no real personnel records**, and **no sensitive vulnerabilities**. All accounts, analytics, inquiries, and administrative logs are fictional demonstration data.

---

## Technology Stack

- **Frontend:** Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, Radix/Shadcn UI primitives, Lucide React, Recharts, Framer Motion, Sonner toasts
- **Backend:** Next.js Route Handlers (REST APIs), Server Components, Zod validation, OpenAPI 3.1 JSON (`/api/docs`)
- **Database:** PostgreSQL 16, Prisma ORM (17 normalized tables, soft deletion, indexes, idempotent seed script)
- **Auth & Security:** Auth.js / NextAuth (Credentials + HTTP-only cookies + DB `user_sessions` tracking), RBAC matrix, bcryptjs hashing, sliding-window rate limiting, immutable `audit_logs`
- **DevOps:** Multi-stage `Dockerfile`, `docker-compose.yml` (Next.js, PostgreSQL, pgAdmin 4), persistent volumes, internal Docker network, health checks
- **Testing:** Vitest, React Testing Library, Playwright E2E

---

## Quick Start with Docker Compose (Recommended)

1. Copy the environment file:
   ```bash
   cp .env.example .env
   ```
2. Start all three services (Next.js App, PostgreSQL 16, pgAdmin 4):
   ```bash
   docker compose up --build
   ```
   The app entrypoint automatically waits for PostgreSQL, synchronizes the Prisma schema, seeds the database idempotently, and launches the portal on **http://localhost:3000**.

3. Access services:
   - **Portal & Admin Console:** http://localhost:3000
   - **OpenAPI Spec (JSON):** http://localhost:3000/api/docs
   - **Health Check:** http://localhost:3000/api/health
   - **pgAdmin 4:** http://localhost:5050

---

## Connecting pgAdmin 4 to the PostgreSQL Container

The Compose stack pre-mounts `docker/pgadmin/servers.json` so **Bharat Defence PostgreSQL** appears automatically under **Servers**. If connecting manually:

1. Open **http://localhost:5050** and sign in with:
   - Email: `admin@bharatdefence.demo`
   - Password: `PgAdmin_Demo_2025!` (or your `.env` values)
2. Right-click **Servers → Register → Server**:
   - **Name:** `Bharat Defence PostgreSQL`
   - **Host name/address:** `postgres` *(Docker internal service name — NOT `localhost`)*
   - **Port:** `5432`
   - **Maintenance database:** `bharat_defence`
   - **Username:** `bharat_admin`
   - **Password:** `bharat_secure_pass_2025`

From host-machine tools (e.g., `npx prisma studio`, DBeaver, `psql`), connect to **`localhost:5432`**.

---

## Fictional Seeded Demo Accounts

| Role | Email | Password | Scope |
|---|---|---|---|
| **Super Admin** | `superadmin@bharatdefence.demo` | `Admin@12345` | Full access (all branches, users, roles, audit logs, settings) |
| **Administrator (Army)** | `army.admin@bharatdefence.demo` | `Branch@12345` | Indian Army content, equipment, announcements, gallery |
| **Administrator (Navy)** | `navy.admin@bharatdefence.demo` | `Branch@12345` | Indian Navy fleet, announcements, gallery |
| **Content Manager (IAF)** | `iaf.editor@bharatdefence.demo` | `Editor@12345` | Create/edit Air Force entries (submitted for review) |
| **Public Visitor** | `visitor@bharatdefence.demo` | `Visitor@12345` | Public read-only portal access |

---

## Local Development (Without Docker for Next.js)

```bash
npm install
docker compose up -d postgres pgadmin
cp .env.example .env
npx prisma generate
npx prisma db push
npm run prisma:seed
npm run dev
```

---

## Key REST API Endpoints

### Public
- `GET /api/health` — Database & app health check
- `GET /api/docs` — OpenAPI 3.1 specification
- `GET /api/branches` / `GET /api/branches/[slug]`
- `GET /api/army/equipment` — Supports `?search=&category=&page=&limit=&sort=&order=`
- `GET /api/navy/fleet`
- `GET /api/air-force/aircraft`
- `GET /api/equipment/[slug]`
- `GET /api/announcements`
- `GET /api/gallery`
- `GET /api/search?q=...&branch=...`
- `POST /api/contact` — Rate-limited & Zod-validated inquiry submission

### Admin (Auth + RBAC enforced server-side)
- `GET /api/admin/dashboard`
- `GET/POST /api/admin/branches`, `PUT/DELETE /api/admin/branches/[id]`
- `GET/POST /api/admin/equipment`, `PUT/DELETE /api/admin/equipment/[id]`
- `GET/POST /api/admin/announcements`, `PUT/DELETE /api/admin/announcements/[id]`
- `GET/POST /api/admin/gallery`, `PUT/DELETE /api/admin/gallery/[id]`
- `GET/POST /api/admin/users`, `PUT/DELETE /api/admin/users/[id]`
- `GET /api/admin/roles`
- `GET/POST /api/admin/personnel`, `PUT/DELETE /api/admin/personnel/[id]`
- `GET /api/admin/messages`, `PUT/DELETE /api/admin/messages/[id]`
- `GET /api/admin/audit-logs`
- `GET/PUT /api/admin/settings`
- `POST /api/upload` — Image upload (JPEG/PNG/WebP, size-limited)

---

## Testing & Verification

```bash
npm run typecheck     # TypeScript strict check
npm run lint          # ESLint check
npm test              # Vitest unit tests
npm run build         # Production Next.js build
npm run test:e2e      # Playwright E2E tests (requires running app)
```
