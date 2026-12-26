# Phase 2 — Authentication, Authorization & Tenant Isolation Implementation Plan

**Date:** 2026-12-26 (Updated with Provisional Decisions & Security Review)  
**Mode:** Analysis & Planning Only — **No code, schema, migrations, routes, UI, packages, or configuration modified**  
**Target Repository:** `D:/LMS` (`apps/api` NestJS 11 + `apps/web` Next.js 15)

---

## 0. Decision Status Table

| # | Decision Topic | Status | Summary |
|---|---|---|---|
| 1 | `STAFF` (`OFFICE` / `GUARD`) permissions | **Provisional — Sub-items Pending** | Derived strictly from Developer Guide; `STAFF` never inherits `PRINCIPAL` permissions; exact `OFFICE` endpoint boundaries marked `DECISION REQUIRED` |
| 2 | Browser Auth Transport | **Approved (Provisional)** | `HttpOnly`, `Secure` (prod), `SameSite=Lax` cookies + CSRF protection + refresh rotation; **no `localStorage` tokens** |
| 3 | `OWNER` on School Operational APIs | **Approved (Provisional)** | Always `403 Forbidden` |
| 4 | School Users on Owner-Only APIs | **Approved (Provisional)** | Always `403 Forbidden` |
| 5 | Demo Quick-Login | **Approved (Provisional)** | Uses normal `POST /api/v1/auth/login` with seeded demo credentials; zero auth bypass |

---

## 1. Executive Summary

Phase 2 replaces the development-only `MockTenantMiddleware` in `apps/api` with production-grade authentication, two-system ("One Backend, Two Doors") authorization boundaries, `STAFF` subtype enforcement, tenant-status lockout (`TenantStatusGuard`), and strict `tenantId` isolation backed by PostgreSQL (`User`, `Role`, `UserRole`, `RefreshToken`, `AuditLog`). No second backend, second database, or fourth school panel is introduced.

---

## 2. Confirmed Architecture

- **One Backend Only:** Single NestJS 11 application (`apps/api`), single PostgreSQL database (`apps/api/prisma/schema.prisma`), global prefix `/api/v1`.
- **Two Systems ("Two Doors"):**
  - **System 1 — School System:** Multi-tenant (`tenantId` required), serving **3 panels** (`PRINCIPAL` Desktop, `TEACHER` Mobile, `PARENT` Mobile) plus `STAFF` (`OFFICE` | `GUARD`) operating inside the School System.
  - **System 2 — Owner / Super Admin System:** Platform-only (`OWNER` with `UserRole.tenantId === null`), separate login (`POST /api/v1/auth/owner/login`), `/api/v1/admin/*` APIs, completely unlinked and blocked from School users.

---

## 3. Current Repository Findings (Phase 1 Baseline Verification)

Inspected `apps/api/prisma/schema.prisma`, `apps/api/prisma/migrations/`, `apps/api/src/database/seed.ts`, and `apps/api/src/**`:
- **Confirmed Accurate:** Prisma schema & incremental migration (`20261226151000_phase1_schema_corrections`) exist with `RoleCode` (`OWNER`, `PRINCIPAL`, `TEACHER`, `PARENT`, `STAFF`), `StaffType` (`OFFICE`, `GUARD`), `Tenant.isDemo`, nullable `User.email`/`mobile` with `CHECK` + partial unique indexes, `UserRole` with `UserRole_owner_unique_idx`, `RefreshToken`, and `AuditLog`.
- **Confirmed Unimplemented:** `AuthModule` is an empty `@Module({})`; `ClassesController` and `DashboardController` are empty scaffolds; `MockTenantMiddleware` populates mock `tenantId` in non-production and skips in `production`; no `@nestjs/jwt`, `helmet`, or `@nestjs/throttler` are installed in `apps/api/package.json`; live PostgreSQL migration/seed/integration tests remain pending DB provisioning.
- **Discrepancy Noted:** `apps/api/src/common/tenant/tenant-context.service.ts` currently stores only `{ tenantId, tenantSlug, isMock }` and must be extended in Phase 2 to carry `userId`, `role`, `staffType`, and `sessionId` (with `tenantId` optional for `OWNER`).

---

## 4. Existing Authentication & Security Code Inventory

| File | Current State | Security Gap |
|---|---|---|
| `apps/api/src/auth/auth.module.ts` | Empty `@Module({})` | No login, refresh, logout, JWT, or password verification |
| `apps/api/src/tenants/mock-tenant.middleware.ts` | Injects `tenant-dev-001` in dev; no-ops in `production` | Not real auth; breaks `requireTenantId()` in production |
| `apps/api/src/common/tenant/tenant-context.service.ts` | `AsyncLocalStorage<TenantContextData>` (`tenantId` only) | Missing `userId`, `role`, `staffType`, `tokenId` |
| `apps/api/src/main.ts` | `ValidationPipe`, `AllExceptionsFilter`, `LoggingInterceptor`, single-origin CORS | Missing `helmet`, rate limiting (`@nestjs/throttler`), cookie parser (if cookies used), multi-origin CORS config |
| `apps/api/src/config/env.validation.ts` | Validates `NODE_ENV`, `PORT`, `CORS_ORIGIN`, `MOCK_TENANT_*`, optional `DATABASE_URL` | Missing `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, TTLs, cookie/CORS settings |
| `apps/api/src/database/seed.ts` | Uses `node:crypto` `scryptSync` (`scrypt:<salt>:<hash>`) | Password hashing helper exists only in `seed.ts`; needs shared `PasswordService` with `timingSafeEqual` |

---

## 5. Authentication Design & Flow Diagrams

### 5.1 School Login (`POST /api/v1/auth/login`)
1. Accepts `{ identifier, password, roleHint? }` (`identifier` = normalized email or mobile; `roleHint` is UI-only and never trusted for authorization).
2. Looks up active `User` (`deletedAt IS NULL`, `email = identifier OR mobile = identifier`).
3. Rejects invalid/missing password using constant-time `crypto.timingSafeEqual` against `scrypt` hash (`401 Unauthorized` — generic `"Invalid credentials"` so account existence is not leaked).
4. Checks `user.status === 'ACTIVE'` (rejects `DISABLED` / `INVITATION_PENDING` with `403`/`401`).
5. Loads active `UserRole` memberships (`isActive: true`) joined with `Role` and `Tenant` (`deletedAt IS NULL`).
6. **System Boundary:** Filters out `OWNER` (`tenantId === null`). If user has **only** `OWNER` role and zero school memberships → reject `401`/`403` (must use Owner door).
7. **Multi-School Resolution:**
   - `0` active school memberships → `403 Forbidden`.
   - `1` active school membership → verify `Tenant.status === 'ACTIVE'` (if `SUSPENDED`/`ARCHIVED`, return `403` with suspension message per Project Guide Sec. 4B); update `lastLoginAt` / `appJoined = true` / `lastOpenedAt`; issue Access Token + Refresh Token (`RefreshToken` row created with SHA-256 `tokenHash`).
   - `>1` active school memberships → return `{ requiresTenantSelection: true, selectionToken, memberships: [{ tenantId, tenantName, role, staffType }] }`. User calls `POST /api/v1/auth/select-tenant` with `{ selectionToken, tenantId }`; server verifies `tenantId` belongs to that `User` in DB before issuing Access + Refresh tokens.

### 5.2 Owner Login (`POST /api/v1/auth/owner/login`)
1. Accepts `{ identifier, password }`.
2. Verifies `User` (`deletedAt IS NULL`, `status === ACTIVE`) and `passwordHash`.
3. Queries `UserRole` where `role.code === 'OWNER'`, `tenantId === null`, `isActive === true`.
4. If absent → **reject (`403 Forbidden`)** (School users cannot use Owner login).
5. Issues Owner-scoped Access Token (`system: 'OWNER'`, `tenantId: null`) + `RefreshToken` (`tenantId: null`) and writes an `AuditLog` login event.

### 5.3 Refresh Token Rotation, Reuse Detection & Logout
```
Client ──POST /auth/refresh──▶ Verify Refresh JWT + lookup SHA-256(token) in RefreshToken
  ├─ Not found / expired ──────────────────────────▶ 401 Unauthorized
  ├─ revokedAt != null (REUSE DETECTED) ───────────▶ Revoke all active RefreshTokens for userId + AuditLog → 401
  └─ Valid & active ───────────────────────────────▶ Transaction: set old revokedAt=now(), insert new RefreshToken, re-verify User/UserRole/Tenant.status → Issue new Access + Refresh tokens
```
- **Logout (`POST /api/v1/auth/logout`):** Sets `revokedAt = now()` on the presented refresh token (and optional `logoutAll` revokes all active tokens for `userId`).

---

## 6. Two-System Security Boundary Matrix

| Caller Token / State | Target Endpoint | Expected Result |
|---|---|---|
| Valid `OWNER` token (`system: OWNER`, `tenantId: null`) | `/api/v1/admin/*` | **200/2xx Allowed** |
| Valid `OWNER` token (`system: OWNER`, `tenantId: null`) | `/api/v1/school/*` (Tenant data) | **403 Forbidden** (per Architecture Spec: Owner does not routinely access school operational APIs unless an explicit audited endpoint is defined later) |
| Any School token (`PRINCIPAL`, `TEACHER`, `PARENT`, `STAFF`) | `/api/v1/admin/*` | **403 Forbidden** |
| School token (Tenant A) | Tenant B data (`tenantId != A`) | **403 / 404 Denied** (never returned; query scoped to Tenant A) |
| Unauthenticated request | Any protected `/api/v1/*` | **401 Unauthorized** |
| Expired / malformed / revoked token | Any protected `/api/v1/*` | **401 Unauthorized** |
| Public health (`/api/v1/health`, `/api/v1/health/ready`) | Public | **200 / 503 Allowed** |

---

## 7. Guards & Authorization Design

Execution order registered globally (or per controller group) via `APP_GUARD`:
1. **`JwtAuthGuard`** (skips `@Public()` routes):
   - Verifies signature & expiry of Access Token.
   - Re-checks `User.status === ACTIVE` & `deletedAt IS NULL` (or caches short-lived revocation check).
   - Populates `TenantContextService` (`AsyncLocalStorage`) with `{ userId, tenantId, role, staffType, system, sessionId }`.
2. **`RolesGuard`**:
   - Reads `@SystemScope('OWNER' | 'SCHOOL')`, `@Roles(...)`, `@StaffTypes(...)`.
   - Enforces `OWNER` (`tenantId === null`) for `/api/v1/admin/*` and School roles for School APIs.
   - Enforces `staffType` (`OFFICE` vs `GUARD`) whenever `role === STAFF`; `STAFF` never inherits `PRINCIPAL` permissions.
3. **`TenantStatusGuard`**:
   - Runs on `SCHOOL` routes: queries `Tenant.status` & `deletedAt`. If `status !== 'ACTIVE'` or `deletedAt !== null`, throws `403 Forbidden` (`"Institution account is suspended or inactive"`), locking out Principal, Teacher, Parent, and Staff immediately—even with previously issued tokens!

---

## 8. Tenant Isolation Design

- **`AsyncLocalStorage` Limitation:** `TenantContextService` carries the verified `{ userId, tenantId, role, staffType }` across async calls, **but `AsyncLocalStorage` alone does not isolate data** if a developer forgets `where: { tenantId }` in a Prisma query.
- **Defense-in-Depth Enforcement:**
  1. **Mandatory Repository/Service Scoping:** Every school-owned query (`findMany`, `findFirst`, `updateMany`, `deleteMany`, `create`) must derive `tenantId` exclusively from `tenantContext.requireTenantId()`.
  2. **Composite Ownership Checks:** Single-record reads/updates/deletes use `findFirst({ where: { id, tenantId } })` or `updateMany({ where: { id, tenantId } })` rather than `findUnique({ where: { id } })`, preventing IDOR across tenants.
  3. **Nested Relations:** Related records (`Student` → `Class`, `Diary` → `Subject`, `UserRole` → `Tenant`) must verify both parent and child belong to the same `tenantId`.
  4. **Memberships:** `UserRole` checks `(userId, tenantId, isActive: true)` on login, tenant switch, and refresh.
  5. **Background Jobs, Notifications, Realtime & Files:** Job payloads must carry `tenantId` and initialize `tenantContext.run(...)`; WebSocket/SSE rooms must join `tenant:{tenantId}:...` strictly server-side; file downloads (payment screenshots, student photos) must validate `tenantId` ownership (or `OWNER` role for payment proofs).

---

## 9. Role & Permission Matrix (Documented Scope Only)

| Area | OWNER | PRINCIPAL | TEACHER | PARENT | STAFF OFFICE | STAFF GUARD |
|---|---|---|---|---|---|---|
| Platform Admin (`/admin/*`, Institutions, Plans, Payments, Requests) | **Allow** | Deny | Deny | Deny | Deny | Deny |
| School Setup, Timings, Privacy, WhatsApp | Deny | **Allow** | Deny | Deny | Deny | Deny |
| Subscription View + Upload Payment Screenshot | Deny | **Allow** | Deny | Deny | Deny | Deny |
| Teachers & Staff CRUD / Password Reset | Deny | **Allow** | Deny | Deny | Deny | Deny |
| Classes, Sections, Subjects | Deny | **Allow** | Read assigned | Deny | `DECISION REQUIRED` | Deny |
| Student Admission / Edit / Import / ID Cards | Deny | **Allow** | Read assigned (privacy) | Own children read | `DECISION REQUIRED` | Gate lookup only |
| Gate Attendance (Scan / Arrival / Departure) | Deny | **Allow** | Deny | Own child status read | `DECISION REQUIRED` | **Allow** |
| Daily Attendance Register | Deny | **Allow** | Assigned classes | Own child read | `DECISION REQUIRED` | Deny |
| Diary & Homework | Deny | **Allow** | Assigned classes/subjects | Own child read-only | Deny | Deny |
| Leave Requests | Deny | Approve / Reject | View | Apply & view own | Deny | Deny |
| Fees, Invoices, Collection, Receipts | Deny | **Allow** | Deny | Own child due/receipts | `DECISION REQUIRED` | Deny |
| Exams & Marks | Deny | Manage + Publish | Enter assigned marks | Published results only | Deny | Deny |
| Chat (Teacher-Parent) | Deny | **Read-only (Audited)** | Assigned parents (R/W) | Child's teacher/office (R/W) | Deny | Deny |
| Notices & Sent Messages Audit | Deny | **Allow** | Read + class notice | Read school + class | `DECISION REQUIRED` | Deny |

---

## 10. Decisions Required Before Phase 2 Implementation

1. **`STAFF (OFFICE)` Exact Permissions:** Confirm which modules `OFFICE` may access (`Fees collection`, `Student admissions/records`, `Attendance register`, `Notices`, `Gate fallback`) vs `PRINCIPAL`-only.
2. **Token Transport Strategy:** Confirm `HttpOnly; Secure; SameSite=Lax` cookies (recommended for Next.js SSR + `middleware.ts` protection) vs `Authorization: Bearer` header (or dual support).
3. **`OWNER` Access to School APIs:** Confirm `OWNER` is strictly blocked (`403`) from all School operational endpoints (matching Two-System Spec & Guide Sec. 8: *"Super admin school data routine mein nahi dekhta"*).
4. **Demo Tenant (`isDemo: true`) Login:** Confirm whether Demo quick-login buttons in Mode A call `POST /api/v1/auth/login` with seeded demo credentials or a dedicated `/api/v1/auth/demo-login` endpoint gated by config.

---

## 11. API Endpoint Impact List (Phase 2)

- **Auth (`AuthController`):** `POST /api/v1/auth/login`, `POST /api/v1/auth/select-tenant`, `POST /api/v1/auth/owner/login`, `POST /api/v1/auth/refresh`, `POST /api/v1/auth/logout`, `GET /api/v1/auth/me`.
- **Health (`HealthController`):** Decorated with `@Public()` (`GET /api/v1/health`, `GET /api/v1/health/ready`).
- **Scaffolds (`ClassesController`, `DashboardController`):** Protected by global `JwtAuthGuard`, `RolesGuard`, `TenantStatusGuard` (no domain CRUD implemented in Phase 2).
- **Admin Test/Stub Guard Verification:** Minimal `GET /api/v1/admin/ping` (or `AdminModule` guard test route) protected by `@SystemScope('OWNER')` + `@Roles(RoleCode.OWNER)` to verify boundary tests.

---

## 12. Exact Files Expected to Be Created or Modified (When Approved)

- **Modify:** `apps/api/package.json` (add `@nestjs/jwt`, `helmet`, `@nestjs/throttler`, `cookie-parser` if cookie mode), `apps/api/src/main.ts`, `apps/api/src/app.module.ts`, `apps/api/src/config/app.config.ts`, `apps/api/src/config/env.validation.ts`, `apps/api/.env.example`, `apps/api/src/common/tenant/tenant-context.service.ts`, `apps/api/src/auth/auth.module.ts`, `apps/api/src/health.controller.ts`.
- **Create:** `apps/api/src/auth/` (`auth.controller.ts`, `auth.service.ts`, `password.service.ts`, `token.service.ts`, `dto/*.dto.ts`, `auth.service.spec.ts`), `apps/api/src/common/decorators/` (`public.decorator.ts`, `roles.decorator.ts`, `staff-types.decorator.ts`, `system-scope.decorator.ts`), `apps/api/src/common/guards/` (`jwt-auth.guard.ts`, `roles.guard.ts`, `tenant-status.guard.ts`), `apps/api/test/auth-security.e2e-spec.ts`.

---

## 13. RefreshToken Schema Assessment & Migration Impact

Inspection of `RefreshToken` in `apps/api/prisma/schema.prisma`:

| Capability | Current Schema Support | Assessment |
|---|---|---|
| Hashed token storage | `tokenHash String @unique` | **Supported** (store SHA-256 hex digest; never raw token) |
| Revocation | `revokedAt DateTime?`, `@@index([userId, revokedAt])` | **Supported** |
| Expiry | `expiresAt DateTime`, `@@index([expiresAt])` | **Supported** |
| Session/device tracking | `userAgent String?`, `ipAddress String?`, `createdAt DateTime` | **Supported** |
| Rotation & Reuse Detection | No `familyId` or `replacedByTokenId` | **Partial** — revoking all `userId` tokens on reuse works as a coarse fallback, but adding `familyId String` + `replacedByTokenId String?` enables per-session-family reuse detection without logging out other devices |

- **Recommendation:** Add `familyId` and `replacedByTokenId` to `RefreshToken` in a small additive Phase 2 migration (non-destructive), or confirm whether coarse `userId`-wide revocation on reuse is sufficient without a migration.

---

## 13A. Cookie, CSRF & Two-System Token Boundary Design

- **Cookie Attributes:**
  - `HttpOnly: true` (blocks JS access; no tokens in `localStorage`)
  - `Secure: nodeEnv === 'production'`
  - `SameSite: 'lax'`
  - Explicit `CORS_ORIGIN` allowlist with `credentials: true` (never `*`).
- **Separate Owner vs School Cookies & JWT Scopes:**
  - **School Cookies:** `lms_school_access` (`Path=/`), `lms_school_refresh` (`Path=/api/v1/auth`), JWT `aud: 'lms-school'`, `system: 'SCHOOL'`.
  - **Owner Cookies:** `lms_owner_access` (`Path=/`), `lms_owner_refresh` (`Path=/api/v1/auth/owner`), JWT `aud: 'lms-owner'`, `system: 'OWNER'`, `tenantId: null`.
  - **Wrong-System Rejection:** `JwtAuthGuard` + `RolesGuard` reject School cookies/tokens on `/api/v1/admin/*` (`403`) and Owner cookies/tokens on School APIs (`403`).
- **CSRF Protection:**
  - For mutating requests (`POST`, `PUT`, `PATCH`, `DELETE`) authenticated via cookies, use **double-submit CSRF token** (`lms_csrf` readable cookie + `X-CSRF-Token` header validated by a global `CsrfGuard`, paired with `Origin`/`Referer` allowlist verification). Exempt only pre-auth `login` / `owner/login` or issue `lms_csrf` on `GET /api/v1/auth/csrf` / initial page load.
- **Multi-School Login Sequence (Server-Side Validation):**
  1. `POST /api/v1/auth/login` verifies `User` password → if `>1` active school `UserRole` rows exist, **does NOT issue `lms_school_access`/`lms_school_refresh`**. Issues short-lived (`5m`) `HttpOnly` `lms_tenant_select` cookie (`purpose: 'TENANT_SELECTION'`, `userId`).
  2. `POST /api/v1/auth/select-tenant` reads `lms_tenant_select`, validates client-provided `tenantId` against PostgreSQL `UserRole (userId, tenantId, isActive: true)` and `Tenant (status: ACTIVE, deletedAt: null)`. Only after DB verification does it clear `lms_tenant_select` and issue `lms_school_access` + `lms_school_refresh`. Client-supplied `tenantId` can never grant membership.
- **Development Safety (`MockTenantMiddleware` Retirement):**
  - Remove `MockTenantMiddleware` from `AppModule.configure()` completely—zero unauthenticated dev tenant bypass. Tests create isolated users/tenants via Prisma on `TEST_DATABASE_URL` and authenticate through real `/api/v1/auth/login` and `/api/v1/auth/owner/login`.

---

## 14. Implementation Sequence (Small, Reviewable Steps)

1. **Step 2.1:** Add validated JWT/security env vars (`JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, TTLs, CORS) + install `@nestjs/jwt`, `helmet`, `@nestjs/throttler`.
2. **Step 2.2:** Implement `PasswordService` (`scrypt` + `timingSafeEqual`) & `TokenService` (Access/Refresh JWTs + `RefreshToken` DB persistence, rotation, reuse detection).
3. **Step 2.3:** Implement `AuthController` + `AuthService` (School login, multi-school `select-tenant`, Owner login, Refresh, Logout, `/me`).
4. **Step 2.4:** Extend `TenantContextService` and implement `JwtAuthGuard`, `RolesGuard`, `TenantStatusGuard`, and decorators (`@Public`, `@Roles`, `@StaffTypes`, `@SystemScope`); retire `MockTenantMiddleware` from default pipeline.
5. **Step 2.5:** Configure `helmet`, `ThrottlerGuard` (strict rate limits on `/auth/*`), and safe error/logging redaction.
6. **Step 2.6:** Execute unit + Supertest/PostgreSQL security test suite (all 15 cases) + full regression suite.

---

## 15. Security Test Plan (15 Required Cases)

| # | Test Case | Expected HTTP Status | Expected Security Outcome |
|---|---|---|---|
| 1 | School login valid / invalid password | `200` / `401` | Valid returns tokens (or `select_tenant`); invalid returns generic `401` |
| 2 | Owner login valid / invalid | `200` / `401` | Only `OWNER` (`tenantId=null`) succeeds; `AuditLog` written |
| 3 | Wrong-system login/token (`OWNER` on School login or School token on `/admin/*`; `OWNER` on `/school/*`) | `403` (or `401` on wrong login door) | Cross-system access strictly blocked |
| 4 | Role authorization (`PARENT` calling `PRINCIPAL` route) | `403` | `RolesGuard` denies |
| 5 | `STAFF` subtype authorization (`GUARD` calling `OFFICE` or `PRINCIPAL` route) | `403` | `StaffType` mismatch denied |
| 6 | Suspended tenant lockout (`Tenant.status = SUSPENDED`) | `403` | `TenantStatusGuard` blocks login & existing active tokens |
| 7 | Cross-tenant read (Tenant A token requesting Tenant B resource ID) | `403` / `404` | Zero Tenant B data returned |
| 8 | Cross-tenant write/update/delete | `403` / `404` | Tenant B record unmodified |
| 9 | Parent accessing another parent's child | `403` / `404` | `parentUserId` check blocks access |
| 10 | Teacher accessing unassigned class | `403` | `TeacherAssignment` check blocks access |
| 11 | Refresh token rotation & reuse detection | `200` then `401` | Reusing rotated token revokes all user `RefreshToken`s + logs `AuditLog` |
| 12 | Logout & token revocation | `200` then `401` | Revoked refresh token rejected |
| 13 | Missing, malformed, or expired JWT | `401` | `JwtAuthGuard` rejects |
| 14 | Soft-deleted or `DISABLED` user | `401` / `403` | Login & existing JWT rejected |
| 15 | `OWNER` `tenantId=null` boundary | `200` on `/admin/*`, `403` on school-scoped | `OWNER` cannot spoof `tenantId` |

---

## 16. Risks, Dependencies & Production Security Review

- **Password Hashing:** `scrypt` (`node:crypto`) already in `seed.ts`; requires shared `PasswordService` with `timingSafeEqual`.
- **JWT & Refresh Secrets:** Must fail-fast in `production` if `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET` are missing or `< 32` chars.
- **CORS, Helmet & Rate Limiting:** Currently single-origin CORS only, no `helmet`, no `@nestjs/throttler` brute-force protection. Must add `helmet()`, `@nestjs/throttler` (tight limits on `/auth/login`, `/auth/owner/login`, `/auth/refresh`), and strict `CORS_ORIGIN` list.
- **Logging & Error Redaction:** `AllExceptionsFilter` and `LoggingInterceptor` must never log `Authorization` headers, cookies, `password`, or `tokenHash`.

---

## 17. Environment & Live PostgreSQL Verification Requirements

- Local host currently lacks PostgreSQL on port `5432` and Docker. Before Phase 2 integration tests can pass live, PostgreSQL must be provisioned and `prisma migrate deploy` + `prisma:seed` executed against both dev and `TEST_DATABASE_URL` databases.

---

## 18. Exact Remaining Decisions Requiring Your Approval Before Implementation

1. **`STAFF (OFFICE)` Exact Permissions:** Confirm each `DECISION REQUIRED` row in Section 9 (`Classes/Subjects` read, `Students` admission/records, `Gate Attendance` fallback, `Daily Attendance`, `Fees collection`, `Notices`).
2. **Refresh Token Family Migration:** Approve adding `familyId` + `replacedByTokenId` to `RefreshToken` in a small additive Phase 2 migration for per-session reuse detection (vs `userId`-wide revocation on reuse without migration).
3. **CSRF Mechanism:** Confirm double-submit CSRF cookie (`lms_csrf` + `X-CSRF-Token` header) + `Origin` check on mutating endpoints.
4. **Prisma `$extends` Tenant Guard:** Confirm adding a Prisma Client extension in `PrismaService` that rejects any `SCHOOL`-context query missing `tenantId` on tenant-owned models as defense-in-depth alongside explicit service `where: { tenantId }`.
