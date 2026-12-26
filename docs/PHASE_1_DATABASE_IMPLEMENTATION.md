# Phase 1 — PostgreSQL + Prisma + Multi-Tenant Database Foundation

**Date:** 2026-12-26  
**Status:** Schema, Migrations, PrismaService, Seed, Health Probe & Unit Tests Implemented (Live PostgreSQL execution pending local/hosted DB provisioning)  
**Scope:** `apps/api` (`prisma/`, `src/database/`, `src/config/`, `src/health.controller.ts`)

---

## 1. Architecture Decisions

1. **PostgreSQL + Prisma ORM (`@prisma/client@^6.6.0`, `prisma@^6.6.0`):** Selected Prisma 6 compatible with NestJS 11 and TypeScript `^5.7.3` in `apps/api`.
2. **Modular Monolith Separation:** Database connectivity lives in a global `DatabaseModule` exporting `PrismaService`, keeping `apps/web` untouched (`localStorage` prototype continues operating uninterrupted).
3. **Environment-Driven Configuration:** `DATABASE_URL` is optional at boot (`env.validation.ts`) so existing non-DB endpoints (`GET /api/v1/health`) and unit tests run without crashing when no DB is provisioned, while `GET /api/v1/health/ready` returns `503 Service Unavailable` when the database is unconfigured or unreachable.
4. **Build-Compatible Seeding:** Because `apps/api/nest-cli.json` compiles `src/` into `dist/`, the seed implementation lives at `apps/api/src/database/seed.ts` and runs via `npm --workspace=apps/api run prisma:seed` (`node dist/database/seed.js`).

---

## 2. Database Design

Core multi-tenant foundation models implemented in `apps/api/prisma/schema.prisma`:

| Model | Purpose | Key Constraints / Features |
|---|---|---|
| `Tenant` | School or College institution | `id` (cuid), `slug` (`@unique`), `code` (`@unique`), `type` (`SCHOOL` \| `COLLEGE`), `status` (`ACTIVE` \| `SUSPENDED` \| `ARCHIVED`), `subscriptionStatus` (`ACTIVE` \| `TRIAL` \| `EXPIRING_SOON` \| `EXPIRED`), `isDemo` (`Boolean`), `deletedAt` soft delete |
| `TenantSettings` | Per-institution operational configuration | `tenantId` (`@unique`, `onDelete: Cascade`), `academicYear`, `workingDays`, `schoolStartTime`, `schoolEndTime`, `attendanceCutoffTime`, `timezone` |
| `User` | Global platform identity (separate from school membership) | `id` (cuid), `email` (`String?`), `mobile` (`String?`), partial unique indexes `WHERE deletedAt IS NULL`, SQL `CHECK (email IS NOT NULL OR mobile IS NOT NULL)`, `passwordHash`, `fullName`, `status`, `appJoined`, `lastOpenedAt`, `deletedAt` |
| `Role` | Canonical RBAC role definitions | `code` (`RoleCode` enum: `OWNER`, `PRINCIPAL`, `TEACHER`, `PARENT`, `STAFF`, `@unique`), `name`, `description` |
| `UserRole` | Scoped role assignment linking `User`, `Role`, and optional `Tenant` | `tenantId` nullable **only** for platform-level `OWNER` (enforced by partial unique index `UserRole_owner_unique_idx`), `staffType` (`StaffType?`: `OFFICE` \| `GUARD` for `STAFF`), `@@unique([userId, roleId, tenantId])`, `isActive` |
| `RefreshToken` | Stateful session/refresh token tracking | `tokenHash` (`@unique`), `userId`, `tenantId`, `expiresAt`, `revokedAt`, `userAgent`, `ipAddress` |
| `AuditLog` | Tenant- and actor-scoped business audit trail | `tenantId` (`onDelete: SetNull`), `actorUserId` (`onDelete: SetNull`), `action`, `entityType`, `entityId`, `details` (`Json?`), `ipAddress` |

---

## 3. Prisma Schema Overview

- **File:** `apps/api/prisma/schema.prisma`
- **Generator:** `prisma-client-js`
- **Datasource:** `postgresql` using `env("DATABASE_URL")`
- **Enums:** `InstitutionType`, `TenantStatus`, `SubscriptionStatus`, `UserStatus`, `RoleCode`
- **Indexes:** Composite indexes on `(status, deletedAt)` for `Tenant` and `User`, `(tenantId, isActive)` and `(userId, isActive)` for `UserRole`, `(userId, revokedAt)`, `(tenantId)`, `(expiresAt)` for `RefreshToken`, and `(tenantId, createdAt)`, `(actorUserId, createdAt)`, `(entityType, entityId)` for `AuditLog`.

---

## 4. Entity Relationships

```
Tenant (1) ──── (0..1) TenantSettings
  │
  ├── (0..N) UserRole ──── (N..1) Role
  │             │
  │             └── (N..1) User
  │
  ├── (0..N) RefreshToken ──── (N..1) User
  └── (0..N) AuditLog ──────── (N..1) User
```

- **Identity vs. Membership:** `User` represents authentication identity; `UserRole` represents tenant-scoped authorization. A user's `tenantId` on `UserRole` is `NULL` only for platform `OWNER` and non-null for `PRINCIPAL`, `TEACHER`, `STUDENT`, and `PARENT`.

---

## 5. Tenant Ownership Strategy & PostgreSQL RLS Evaluation

- **Application-Layer Scoping:** Every school-owned model (`TenantSettings`, school `UserRole`, school `RefreshToken`, school `AuditLog`) carries a `tenantId` foreign key referencing `Tenant(id)`. In future phases, `TenantContextService` (`AsyncLocalStorage`) will be populated exclusively from verified JWT/session claims—never from unverified request bodies or query parameters.
- **PostgreSQL Row-Level Security (RLS) Evaluation:**
  - **Defense-in-Depth Fit:** RLS policies (e.g., `CREATE POLICY tenant_isolation ON ... USING (tenant_id = current_setting('app.current_tenant_id', true))`) provide strong secondary protection against accidental missing `WHERE tenantId = ...` filters in raw SQL or service methods.
  - **Operational Trade-offs:** Prisma Client uses connection pooling, so enabling RLS requires wrapping tenant queries in transactions that execute `SET LOCAL app.current_tenant_id = '...'` (or using a Prisma Client extension `$extends`), and maintaining a separate non-RLS/bypass role for platform `OWNER` operations and migrations.
  - **Recommendation:** Adopt application-level `TenantContextService` + Prisma middleware/extension enforcement in Phase 2/3 first, and layer PostgreSQL RLS (`SET LOCAL` inside `$transaction`) onto tenant-owned tables once connection pooling and `OWNER` bypass roles are configured.

---

## 6. Environment Configuration

- **Template:** `apps/api/.env.example` (safe placeholders only, no secrets):
  - `DATABASE_URL="postgresql://postgres:postgres@localhost:5432/lms_dev?schema=public"`
  - `# TEST_DATABASE_URL="postgresql://postgres:postgres@localhost:5432/lms_test?schema=public"`
- **Validation:** `apps/api/src/config/env.validation.ts` validates `DATABASE_URL` as an optional string; `apps/api/src/config/app.config.ts` exposes `app.databaseUrl`.

---

## 7. Migration & Rollback Instructions

Version-controlled migrations:
- `apps/api/prisma/migrations/migration_lock.toml`
- `apps/api/prisma/migrations/20261226143000_init_multi_tenant_foundation/migration.sql`
- `apps/api/prisma/migrations/20261226151000_phase1_schema_corrections/migration.sql` (adds `Tenant.isDemo`, `StaffType`, `RoleCode` update removing `STUDENT` and adding `STAFF`, optional `User.email`/`mobile` with `CHECK` & active partial unique indexes, and `UserRole_owner_unique_idx`)

**Apply migrations (against a running PostgreSQL instance):**
```bash
npm --workspace=apps/api run prisma:generate
npm --workspace=apps/api run prisma:migrate:deploy
```

**Create a new migration during development:**
```bash
npm --workspace=apps/api exec -- prisma migrate dev --name <migration_name>
```

**Rollback strategy:**
- Prisma `migrate deploy` is forward-only in production. To roll back in development/staging, generate a compensating migration (`prisma migrate diff --from-schema-datasource ... --to-schema-datamodel ... --script`) or restore from a pre-migration PostgreSQL snapshot (`pg_restore`).

---

## 8. Seed Instructions

- **Seed file:** `apps/api/src/database/seed.ts` (`seedDatabase(prisma)` + `hashDevPassword` using `node:crypto` `scryptSync`).
- **Safety guard:** Refuses to run when `NODE_ENV === 'production'`.
- **Seeded records (idempotent):**
  - 5 canonical `Role` records (`OWNER`, `PRINCIPAL`, `TEACHER`, `PARENT`, `STAFF`)
  - 1 demo `Tenant` (`Demo Public School`, slug `demo-public-school`, code `DPS-KPR`, `isDemo: true`) + `TenantSettings`
  - 6 development users (`owner@lms-platform.local`, `principal@demopublicschool.local`, `teacher@demopublicschool.local`, mobile-only parent `+923001000003`, `office@demopublicschool.local` as `STAFF/OFFICE`, and mobile-only guard `+923001000005` as `STAFF/GUARD`) with scrypt-hashed dev password.

**Run seed:**
```bash
npm run build:api
npm --workspace=apps/api run prisma:seed
```

---

## 9. Verification & Test Results

Executed after all Phase 1 edits:

| Check | Command | Result |
|---|---|---|
| Frontend unit tests | `npm run test:web` | **PASS** (`3` files, `7/7` tests) |
| Backend unit/HTTP/DB tests | `npm run test:api` | **PASS** (`4` suites passed, `12` passed; `1` suite / `1` test skipped: `database.integration.spec.ts` gated on `TEST_DATABASE_URL`) |
| E2E smoke tests | `npm run test:e2e` | **PASS** (`3/3` Playwright Chromium tests) |
| Frontend typecheck | `npm run typecheck:web` | **PASS** (`0` errors) |
| Frontend lint | `npm run lint:web` | **PASS** (`0` errors) |
| Frontend build | `npm run build:web` | **PASS** (`54/54` static/dynamic entries) |
| Backend build | `npm run build:api` | **PASS** (`nest build` exit `0`) |
| Backend typecheck | `npm --workspace=apps/api exec -- tsc --noEmit` | **PASS** (`0` errors) |
| Prisma schema validation | `npm --workspace=apps/api run prisma:validate` (with placeholder `DATABASE_URL`) | **PASS** (exit `0`) |

**Live PostgreSQL Checks (NOT RUN — no local PostgreSQL or Docker available on host):**
- `prisma migrate deploy` against a live PostgreSQL server
- `prisma:seed` against a live PostgreSQL server
- `database.integration.spec.ts` with `TEST_DATABASE_URL` set

---

## 10. Known Limitations

1. **No Live Database Provisioned Locally:** Host environment had no PostgreSQL service on port `5432` and no Docker daemon, so live migration, seed execution, and `TEST_DATABASE_URL` integration tests remain unexecuted until a PostgreSQL instance is connected.
2. **Prototype Mode Still Active:** `apps/web` still uses `localStorage` stores, and domain REST endpoints (`/classes`, `/students`, `/auth/*`) are not implemented yet.
3. **Not Production Ready:** Authentication, JWT/session issuance, RBAC guards, and tenant-status lockout are scheduled for Phase 2+.

---

## 11. Next-Phase Dependencies (Phase 2)

- Provision PostgreSQL (local or Docker) and run `prisma:migrate:deploy`, `prisma:seed`, and `TEST_DATABASE_URL` integration tests.
- Implement `AuthModule` (password verification, JWT/refresh token rotation via `RefreshToken`, invitation acceptance) and `RolesGuard` / `TenantStatusGuard` wired to `TenantContextService` and `AuditLog`.
