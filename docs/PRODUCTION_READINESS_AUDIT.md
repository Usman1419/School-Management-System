# Production Readiness Audit — Multi-Tenant School & College LMS SaaS

**Repository:** `lms-saas` (`apps/web` + `apps/api`)  
**Audit Date:** 2026-12-26  
**Audit Mode:** Read-Only Assessment (zero application source code, schemas, `package.json`, or tests modified)  
**Verdict:** **NOT PRODUCTION READY**

---

## 1. Executive Summary

The `lms-saas` repository is currently a **high-fidelity frontend SaaS prototype** (`apps/web`, Next.js 15 App Router, 62 `page.tsx` routes) paired with a **foundational NestJS 11 backend scaffold** (`apps/api`).

- **What works:** All 62 frontend routes compile and render cleanly; Super Admin (`/admin/*`) and School Principal (`/`, `/school-admin/*`) workflows operate interactively against client-side `localStorage` stores (`lms_super_admin_store_v1` and `dps_school_admin_store_v1`). The NestJS `GET /api/v1/health` endpoint, global `ValidationPipe`, `AllExceptionsFilter`, `LoggingInterceptor`, and `TenantContextService` (`AsyncLocalStorage`) work. All 15 baseline automated tests (`7` Vitest, `5` Jest/Supertest, `3` Playwright E2E), TypeScript, ESLint, and production builds pass.
- **What is missing / blocking production:** There is **no database or ORM** (no PostgreSQL, no Prisma), **no authentication or session management**, **no RBAC/route protection**, **no production tenant resolution** (`MockTenantMiddleware` skips in `NODE_ENV=production`), **no implemented domain APIs** (`/classes` and `/dashboard` return `404`), **no Teacher/Student/Parent portals**, and **no backend integration** (`apiClient` is unused).

---

## 2. Architecture Assessment

- **Monorepo:** npm workspaces (`apps/web`, `apps/api`).
- **Frontend (`apps/web`):** Next.js `^15.3.1` (`15.5.31`), React `^19.1.0`, TypeScript `strict: true` + `noUncheckedIndexedAccess: true`, Tailwind CSS v4, Lucide icons, Zod `^3.24.3`, React Hook Form `^7.56.1`, TanStack Query `^5.74.4`, Sonner `^2.0.3`.
- **Backend (`apps/api`):** NestJS `^11.0.0`, `@nestjs/config` `^4.0.0` with `class-validator` `env.validation.ts`, `AsyncLocalStorage`-backed `TenantContextService`, Express platform.
- **Routing & State:** Two React Context stores (`AdminStoreProvider` in `apps/web/src/app/admin/layout.tsx`; `SchoolAdminStoreProvider` in `apps/web/src/app/providers.tsx`). No `apps/web/src/middleware.ts` exists.
- **File Uploads / Background Jobs / External Integrations:** Browser-only `FileReader` DataURL previews for logos/photos/attachments; no S3/disk upload service, no Redis/BullMQ, no payment gateway, no SMTP/SMS provider.

---

## 3. Complete Module Inventory

| Module | Status | Implementation Evidence |
|---|---|---|
| Super Admin Dashboard | **UI-Only / Mock Data** (`localStorage`) | `apps/web/src/features/admin/components/super-admin-dashboard.tsx` |
| School / Tenant Management | **UI-Only / Mock Data** (`localStorage`) | `institutions-view.tsx`, `new-institution-view.tsx`, `institution-details-view.tsx` |
| Subscription Plans | **UI-Only / Mock Data** (`localStorage`) | `plans-view.tsx`, `new-plan-view.tsx`, `plan-details-view.tsx` |
| Billing and Payments | **UI-Only / Mock Data** | `payments-view.tsx`, `subscriptions-view.tsx` (no real payment gateway or screenshot upload yet) |
| School Admin Dashboard | **UI-Only / Mock Data** (`localStorage`) | `principal-dashboard-view.tsx`; backend `DashboardController` returns `404` |
| Student Management & ID Cards | **UI-Only / Mock Data** (`localStorage`) | `students-view.tsx`, `student-admission-view.tsx`, `student-profile-view.tsx` |
| Teacher & Staff Management | **UI-Only / Mock Data** (`localStorage`) | `teachers-view.tsx`, `new-teacher-view.tsx`, `teacher-profile-view.tsx` |
| Parent Management (Parents App) | **UI-Only / Mock Data** (`localStorage`) | `parents-view.tsx` (admin toggle only; **no Parent Portal**) |
| Class Management | **UI-Only / Mock Data** (`localStorage`) | `classes-subjects-view.tsx`; backend `ClassesController` returns `404` |
| Section Management | **UI-Only / Mock Data** (`localStorage`) | `class-details-view.tsx` |
| Subjects | **UI-Only / Mock Data** (`localStorage`) | `classes-subjects-view.tsx` |
| Timetable / Lectures | **UI-Only / Mock Data** (`localStorage`) | `classes-subjects-view.tsx` (conflict validation in client store) |
| Student Attendance | **UI-Only / Mock Data** (`localStorage`) | `attendance-register-view.tsx` + `attendance/` tabs & reports |
| Staff Attendance | **UI-Only / Mock Data** (`localStorage`) | `teacher-profile-view.tsx` + `attendance-register-view.tsx` (basic teacher toggle) |
| Gate Attendance | **UI-Only / Mock Data** (`localStorage`) | `gate-attendance-view.tsx` + `gate/` tabs (interactive clicks not executed in browser) |
| Homework | **UI-Only / Mock Data** (`localStorage`) | `diary-homework-view.tsx`, `homework-listing-tab.tsx`, `homework-details-view.tsx` (simulated submissions) |
| School Diary | **UI-Only / Mock Data** (`localStorage`) | `diary-entries-tab.tsx` |
| Exams & Results / Grading | **UI-Only / Mock Data** (`localStorage`) | `exams-view.tsx` (schedule + inline mark update; no gradebooks/report-card PDF/publication) |
| Fees Management | **UI-Only / Mock Data** (`localStorage`) | `fees-view.tsx` (mock units, `Mark Paid`, receipt modal; no installments/discounts/refunds) |
| Leave Management | **UI-Only / Mock Data** (`localStorage`) | `leave-requests-view.tsx` (Approve/Reject) |
| Notices and Announcements | **UI-Only / Mock Data** (`localStorage`) | `notices-view.tsx`, `announcements-view.tsx` |
| Messaging and Chat | **UI-Only / Mock Data** (`localStorage`) | `chat-view.tsx`, `messages-view.tsx` (read-only sent messages) |
| Reports and Analytics | **Partially Implemented (UI-Only)** | `attendance-reports-tab.tsx` (calculated CSVs), `reports-view.tsx` (static Super Admin preview) |
| Settings & User Profile | **Partially Implemented (UI-Only)** | `school-setup-view.tsx` (`localStorage`); `settings-view.tsx` & `profile-view.tsx` (preview toast only); `users-view.tsx` (preview invite) |
| Notifications | **UI-Only / Mock Data** | `notifications-view.tsx` (in-memory mark-read) |
| Learning Management (Courses/Lessons) | **Not Implemented** | No course/lesson/video/quiz LMS module exists |
| Payroll | **Not Implemented** | Only optional `basicSalary` field on staff profile; no payroll runs/payslips |
| Library, Transport, Inventory | **Not Implemented** | Not present in repository |
| Teacher Portal / Student Portal / Parent Portal | **Not Implemented** | Only Super Admin & School Principal UIs exist |
| Backend Health Check | **Implemented (Backend)** | `apps/api/src/health.controller.ts` (`GET /api/v1/health`) |

---

## 4. Role-Based Access Matrix

| Role | Login/Logout | Page-Level Access Control | API-Level Access Control | Observed Reality |
|---|---|---|---|---|
| **Super Admin (`OWNER`)** | Not implemented | None (`apps/web/src/middleware.ts` absent) | None (`AuthModule` empty) | Anyone can open `/admin/*` directly without authentication |
| **School Admin (`PRINCIPAL`)** | Not implemented | None | None | Anyone can open `/` or `/school-admin/*` and also `/admin/*` |
| **Teacher** | Not implemented | No Teacher Portal | None | Cannot log in; no teacher-scoped views or guards |
| **Student** | Not implemented | No Student Portal | None | Homework submissions are simulated via staff UI |
| **Parent** | Not implemented | No Parent Portal | None | Only admin-side parent directory exists |

---

## 5. Multi-Tenant Security Assessment

- **Tenant Assignment & Context:** `MockTenantMiddleware` (`apps/api/src/tenants/mock-tenant.middleware.ts#L17-L53`) injects `tenant-dev-001` (`isMock: true`) only when `NODE_ENV !== 'production'`. In `production`, it calls `next()` without setting any context, causing `TenantContextService.requireTenantId()` (`tenant-context.service.ts#L34-L40`) to throw `401 Unauthorized`.
- **Database Scoping & Cross-Tenant Isolation:** **Not implemented.** No database or tenant-scoped queries exist.
- **File Uploads & Caching:** Frontend `FileReader` stores base64/metadata in browser `localStorage`; no server-side tenant-isolated object storage or Redis cache exists.
- **Cross-Tenant Leakage Risk:** High/Critical once backend endpoints are added unless every Prisma query, relation check, and file download enforces `tenantId` from verified auth context.

---

## 6. Frontend Audit

- **API Disconnection:** `apps/web/src/lib/api-client.ts` and `QueryClientProvider` (`providers.tsx`) are configured but **never called** by any feature module.
- **Duplicate Route Trees:** School Admin routes exist under both root (`/classes`, `/students`, `/diary`, etc.) and `/school-admin/*` (`/school-admin/diary-homework`, `/school-admin/diary`, etc.).
- **Unverified Interactive Flows:** `/gate-attendance` interactive buttons (`StudentGateTab`, `VisitorGateTab`, `GateRegisterTab`), `/admin/plans/new`, `/students/new`, `/teachers/new`, and `/teachers/[id]` tabs were smoke-tested (`HTTP 200`) but not fully exercised end-to-end in the latest browser pass.
- **Type Safety & Console:** `tsc --noEmit` passes with `0` `: any` / `as any` usages; `0` browser console errors observed on audited routes.

---

## 7. Backend / API Audit

| Endpoint | Method | Actual Status | Notes |
|---|---|---|---|
| `/api/v1/health` | `GET` | **Implemented (`200 OK`)** | Verified via live probe & Supertest (`health.controller.spec.ts`) |
| `/api/v1/classes` (+ `/:id`) | `GET`/`POST`/`PATCH`/`DELETE` | **Missing (`404`)** | `ClassesController` (`classes.controller.ts#L4-L7`) and DTOs are empty |
| `/api/v1/dashboard/*` | `GET` | **Missing (`404`)** | `DashboardController` (`dashboard.controller.ts#L4-L7`) is empty |
| `/api/v1/auth/*`, `/users/*`, `/tenants/*` | Any | **Missing (`404`)** | Empty module scaffolds only |

- **Missing Backend Controls:** No `AuthGuard`, no `RolesGuard`, no rate limiting (`@nestjs/throttler`), no Helmet security headers, and `CORS_ORIGIN` defaults to a single origin (`http://localhost:3000`) in `env.validation.ts#L32`.

---

## 8. Database Audit

- **Status:** **Not Implemented.** `apps/api/src/database/database.module.ts` is an empty `@Global() @Module({})`. Neither `prisma` nor `@prisma/client` is installed, and no `schema.prisma` or migrations exist.
- **Client-Side Data Integrity:** `SchoolAdminStoreProvider` (`dps_school_admin_store_v1`) preserves historical `classId`/`sectionId` on student attendance records during transfers, and `AdminStoreProvider` (`lms_super_admin_store_v1`) isolates plan edits from existing institution subscription snapshots. However, `localStorage` is single-browser-origin only and has a ~5MB quota limit (storing base64 images from `FileReader` in `localStorage` risks `QuotaExceededError`).

---

## 9. Business Logic Audit

- **Student Management:** Admission, class/section transfer, activation/deactivation, and ID card preview work in client state; promotion/graduation and withdrawal workflows are absent.
- **Attendance:** Duplicate-submission lock, Edit Mode confirmation, operating-day check (`schoolSetup.workingDays`), and monthly profile summaries work; public holidays are not modeled.
- **Fees:** Basic `Mark Paid` (full remaining balance) and mock receipt preview work; installments, partial custom payment amounts, discounts/scholarships, refunds, and late fines are absent.
- **Examinations:** Schedule view and inline `obtainedMarks` input work; exam creation, grading scales, result publication locks, and report cards are absent.
- **Teacher & Parent:** Teacher assignment & timetable conflict validation work in School Admin; **Teacher and Parent self-service portals do not exist**.

---

## 10. Security Findings

- **P0 — No Authentication or Session Management (`apps/api/src/auth/auth.module.ts`).**
- **P0 — No Authorization / RBAC Guards; `/admin/*` publicly accessible without login (`apps/web/src/app/admin/layout.tsx`, no `middleware.ts`).**
- **P0 — No Production Tenant Isolation (`apps/api/src/tenants/mock-tenant.middleware.ts#L30-L33`).**
- **P1 — Unencrypted PII & Mock Financial Data in `localStorage` (`school-admin-store.tsx#L421`, `admin-store-context.tsx#L211`).**
- **P2 — Missing Security Headers & Rate Limiting (`apps/api/src/main.ts`, `apps/web/next.config.ts`).**
- **P2 — Known Dependency Vulnerabilities (`npm audit`):** `22` vulnerabilities (`20` moderate, `2` high): `postcss <=8.5.22` (high, via `next`), `zod <4.6.6` (high), `glob`/`minimatch` (moderate, via `@nestjs/cli`/`jest`).

---

## 11. Automated Testing Results

All commands executed on 2026-12-26 with **exit code `0`**:
- `npm run test:web` (Vitest): **PASS** (`3` files, `7/7` tests)
- `npm run test:api` (Jest + Supertest): **PASS** (`2` suites, `5/5` tests)
- `npm run test:e2e` (Playwright Chromium): **PASS** (`3/3` tests)
- `npm run typecheck:web`: **PASS** (`0` errors)
- `npm run lint:web`: **PASS** (`0` errors, `0` warnings)
- `npm run build:web`: **PASS** (`54/54` static/dynamic entries)
- `npm run build:api`: **PASS** (`nest build`)

---

## 12. Performance Assessment

- **Bundle Sizes (Observed from `next build`):** Shared JS `103 kB`; individual routes `119 kB`–`177 kB` First Load JS (clean/lightweight).
- **Code-Based Risks:**
  - `school-admin-store.tsx` (`2,477` lines) triggers broad context re-renders and full `JSON.stringify` `localStorage` writes on every state change.
  - Base64 image previews (`FileReader`) stored inside `localStorage` can bloat payload size and hit browser storage quotas.
  - Unbounded client-side arrays (no server-side pagination yet).

---

## 13. UI/UX Assessment

- **Strengths:** Consistent Light SaaS theme, responsive mobile drawer sidebar, sticky-right `Actions` columns on wide tables (`/admin/plans`, `/diary`, `/students`), clear empty/error states, and inline validation on core dialogs.
- **Weaknesses:** Dual route trees (`/` vs `/school-admin/*`), some oversized components (`institution-details-view.tsx` 1,126 lines, `student-profile-view.tsx` 988 lines), and preview-only Super Admin pages (`/admin/settings`, `/admin/profile`, `/admin/reports`, `/admin/users`).

---

## 14. Production Deployment Assessment

- **Missing for Production:** PostgreSQL + Prisma schema/migrations, `.env` secrets management, `NODE_ENV=production` tenant/auth pipeline, HTTPS/reverse-proxy config, Helmet/CORS multi-origin config, structured log aggregation, health check DB probe, and CI/CD pipeline.

---

## 15. Complete Bug Register (Production-Readiness Findings)

| Issue ID | Priority | Module | Affected Role | Description | File & Line | Status |
|---|---|---|---|---|---|---|
| **PR-001** | **P0** | Authentication | All | No authentication, password hashing, JWT/session, or login/logout exists | `apps/api/src/auth/auth.module.ts#L1-L8` | Open |
| **PR-002** | **P0** | Authorization / RBAC | All | No route guards or Next.js middleware; any user can access `/admin/*` and `/school-admin/*` | `apps/web/src/app/admin/layout.tsx#L5-L11`, missing `apps/web/src/middleware.ts` | Open |
| **PR-003** | **P0** | Multi-Tenancy | All | `MockTenantMiddleware` skips in `production`, causing `requireTenantId()` to throw `401` | `apps/api/src/tenants/mock-tenant.middleware.ts#L30-L33`, `tenant-context.service.ts#L34-L40` | Open |
| **PR-004** | **P0** | Database | All | Phase 1 Prisma schema + incremental correction migration (`RoleCode` with `STAFF`, `StaffType`, `Tenant.isDemo`, optional `User.email`/`mobile` with `CHECK` + active partial unique indexes, `UserRole_owner_unique_idx`), `PrismaService`, seed script, and DB health probe implemented; pending live PostgreSQL provisioning, `prisma migrate deploy`, and `TEST_DATABASE_URL` integration run | `apps/api/prisma/schema.prisma`, `apps/api/src/database/prisma.service.ts` | In Progress (Phase 1 Schema Complete) |
| **PR-005** | **P1** | Backend API | Principal / Owner | `ClassesController`, `DashboardController`, and DTOs are empty scaffolds returning `404` | `apps/api/src/classes/classes.controller.ts#L4-L7`, `dashboard.controller.ts#L4-L7` | Open |
| **PR-006** | **P1** | Frontend Integration | All | `apiClient` is unused; all UI operations mutate client-side `localStorage` instead of backend APIs | `apps/web/src/lib/api-client.ts#L1-L101` | Open |
| **PR-007** | **P1** | Tenant Lockout | Principal / Teacher / Parent | Suspending an institution only toggles UI state; no backend `TenantStatusGuard` enforces lockout | `apps/web/src/features/admin/context/admin-store-context.tsx` | Open |
| **PR-008** | **P1** | Subscription & Billing | Principal / Owner | No Principal payment screenshot upload or Owner approve/reject workflow connected to backend | `apps/web/src/features/school-admin/components/` (subscription) | Open |
| **PR-009** | **P2** | Security / Deps | All | `npm audit` reports `22` vulnerabilities (`2` high: `postcss`, `zod`; `20` moderate) | `package-lock.json` | Open |
| **PR-010** | **P2** | Security / API | All | No rate limiting (`@nestjs/throttler`), Helmet headers, or multi-origin CORS support | `apps/api/src/main.ts#L21-L26` | Open |
| **PR-011** | **P2** | Performance / Arch | School Admin | Monolithic `school-admin-store.tsx` (`2,477` lines) + base64 `localStorage` risk quota errors | `apps/web/src/features/school-admin/context/school-admin-store.tsx#L1-L2477` | Open |
| **PR-012** | **P2** | Business Logic | School Admin | Fees lacks installments/discounts/refunds; Exams lacks creation & result publication controls | `fees-view.tsx`, `exams-view.tsx` | Open |
| **PR-013** | **P3** | UI / Maintenance | School Admin | Duplicate route trees (`/` vs `/school-admin/*`) and oversized view files (`>900` lines) | `apps/web/src/app/` | Open |

*(Previously audited prototype UI bugs `BUG-001`–`BUG-005`, `BUG-008`, `BUG-009`, `BUG-011` in `docs/PROJECT_QA_AUDIT_REPORT.md` are verified Resolved.)*

---

## 16. Missing Functionality Register

- Teacher Portal, Student Portal, Parent Portal.
- LMS Courses, Lessons, Video/Content Delivery, Quizzes.
- Real File/Object Storage (S3/R2/local signed uploads) for photos, attachments, and payment screenshots.
- Email/SMS delivery for 24h admin invitations and notices.
- Payroll, Library, Transport, Inventory, Holiday Calendar.

---

## 17. Test Coverage Gaps

- Zero automated tests for Gate Attendance, Student Attendance, Fees, Exams, Leave Requests, Notices, Chat, or School Setup.
- No database integration tests, auth/RBAC security tests, or cross-tenant isolation tests (blocked until DB & Auth exist).

---

## 18. Critical Risks

1. **Unauthenticated Access:** Deploying as-is exposes `/admin/*` and `/school-admin/*` to the public internet with zero login.
2. **Data Loss:** Clearing browser storage wipes all School & Super Admin state.
3. **Production API Failure:** Running `apps/api` with `NODE_ENV=production` breaks tenant resolution (`401`) and domain routes (`404`).

---

## 19. Prioritized Remediation Roadmap

1. **Phase 1 (P0 — Schema & Foundation Implemented):** Prisma + PostgreSQL schema (`Tenant`, `TenantSettings`, `User`, `Role`, `UserRole`, `RefreshToken`, `AuditLog`), initial migration, `PrismaService`, dev seed, and `/api/v1/health/ready` implemented (see `docs/PHASE_1_DATABASE_IMPLEMENTATION.md`). Pending live PostgreSQL provisioning to run `prisma migrate deploy`, seed, and `TEST_DATABASE_URL` integration tests, plus future academic/billing domain models (`Plan`, `Subscription`, `PaymentProof`, academic models) in Phase 3.
2. **Phase 2 (P0):** Implement `AuthModule` (JWT/cookies, password hashing, invitation acceptance) + `RolesGuard` (`OWNER` vs `PRINCIPAL`/`TEACHER`/`PARENT`) + `TenantStatusGuard` (3-panel lockout on suspension) + Next.js `middleware.ts`.
3. **Phase 3 (P1):** Implement NestJS REST APIs (`classes`, `students`, `teachers`, `attendance`, `diary`, `fees`, `exams`, `admin/institutions`, `admin/plans`, `admin/subscriptions`, `payment-proofs`) with DTO validation and `tenantId` scoping.
4. **Phase 4 (P1):** Connect `apps/web` modules to `apiClient` + TanStack Query, replacing `localStorage` stores and adding Principal payment-screenshot upload + Owner approval workflow.
5. **Phase 5 (P2):** Add Helmet, rate limiting, dependency upgrades (`zod`, `next`/`postcss`), object storage for uploads, and expanded Vitest/Jest/Playwright security & cross-tenant E2E tests.

---

## 20. Final Production Readiness Verdict

**FAIL — NOT READY FOR PRODUCTION.**  
The project is a clean, well-tested **frontend UI prototype** with a **minimal NestJS health-check scaffold**, suitable for further UI prototyping and stakeholder demos, but **must not** be deployed for live schools until database persistence, authentication, RBAC, tenant isolation, and backend APIs are implemented.
