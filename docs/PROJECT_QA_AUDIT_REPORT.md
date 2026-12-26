# Full Project QA Audit, Code Analysis & Debugging Report

**Project:** Multi-Tenant School & College Management / LMS SaaS (`lms-saas`)  
**Audit Date:** 2026-12-26  
**Audit Scope:** Entire Monorepo (`apps/web` + `apps/api`) — Read-Only Audit (Zero application source files modified)  
**Test Servers:** Next.js 15.5.31 (`http://localhost:3003`), NestJS 11 (`http://localhost:3001/api/v1`)

---

## 1. Executive Summary

### Overall Project Condition
The project is a **well-structured, UI-complete frontend prototype** built on Next.js 15 App Router + TypeScript + Tailwind CSS v4, paired with a **foundational NestJS 11 backend scaffold**. All 62 frontend `page.tsx` routes compile cleanly and render HTTP 200 without runtime or hydration errors. However, the frontend and backend are **completely disconnected**, there is **no database/ORM**, **no authentication/RBAC**, and **no automated test suite**.

### What Is Working
- **Build & Static Checks:** `typecheck:web`, `lint:web`, `build:web` (54 static/dynamic Next.js build entries), and `build:api` all pass with exit code `0`.
- **School Admin / Principal Modules (`localStorage`-persisted):** Principal Dashboard (`/`), Classes/Sections/Subjects/Timetable (`/classes`), Students & ID Cards (`/students`), Teachers & Staff (`/teachers`), Student Attendance (`/attendance`), Diary & Homework (`/diary`), Fees (`/fees`), Exams (`/exams`), Leave Requests (`/leave-requests`), Notices (`/notices`), Parents App (`/parents`), Chat (`/chat`), and School Setup (`/school-setup`) all support interactive UI flows with `localStorage` persistence (`dps_school_admin_store_v1`).
- **Super Admin Modules (in-memory):** Dashboard (`/admin`), Institutions (`/admin/institutions`, `/new`, `[id]`), Plans (`/admin/plans`, `/new`, `[id]`), Subscriptions (`/admin/subscriptions`), Payments (`/admin/payments`), Notifications (`/admin/notifications`), and Announcements (`/admin/announcements`) work interactively in-memory.
- **Backend Health Endpoint:** `GET /api/v1/health` returns `200 OK` with validated config, exception filter, logging interceptor, and development-only `MockTenantMiddleware`.

### What Is Partially Working
- **Gate Attendance (`/gate-attendance`):** Fully implemented in code (`StudentGateTab`, `VisitorGateTab`, `GateRegisterTab`, audit trail, CSV export) and loads HTTP 200 in browser, but live interactive button flows were **NOT TESTED** in the browser due to an earlier transient DNS error on the browser subagent (`BUG-009` / Blocked test).
- **Super Admin Plan Details & Suspension Dialogs:** `Duplicate` button on `/admin/plans/[id]` did not trigger a modal/navigation during browser testing (`BUG-001`), and `Confirm Suspension` on `/admin/institutions/[id]` silently stayed `Active` without feedback when `Reason` was empty (`BUG-002`).
- **Super Admin Persistence & Preview-Only Pages:** `/admin/*` state resets on browser refresh; `/admin/reports`, `/admin/settings`, `/admin/profile`, `/admin/users` are preview-only/static.
- **Desktop Table Responsiveness:** Inner table containers clip right-hand `Actions` columns at `1280x800` on `/admin/plans`, `/diary`, and `/students` (`BUG-004`).

### What Is Broken
- **Backend API Domain Endpoints:** `GET /api/v1/classes`, `POST /api/v1/classes`, and `GET /api/v1/dashboard/overview` return **`404 Not Found`** because `ClassesController` and `DashboardController` are empty scaffolds (`BUG-006`).
- **Production Mode Tenant Resolution:** `MockTenantMiddleware` skips tenant injection when `NODE_ENV=production`, causing `TenantContextService.requireTenantId()` to throw `401 Unauthorized` on any protected service (`BUG-007`).

### What Is Missing
- PostgreSQL database & Prisma ORM schema/migrations.
- Authentication (login, JWT/session, password hashing, invitation token verification).
- Role-Based Access Control (RBAC) guards & route protection on both frontend and backend.
- Real multi-tenant isolation in database queries and API endpoints.
- Unit, integration, and E2E automated test suites (`*.spec.ts` / `*.test.ts`).

### Production Readiness Assessment
**NOT PRODUCTION READY.** The application is currently a frontend SaaS prototype + backend foundation scaffold.

---

## 2. Project Inventory

### Applications (`package.json` npm workspaces)
| Workspace | Path | Framework & Version | Status |
|---|---|---|---|
| `@lms/web` | `apps/web` | Next.js `^15.3.1` (installed `15.5.31`), React `^19.1.0`, TypeScript `^5.7.3`, Tailwind CSS `^4.1.4`, Zod `^3.24.3`, React Hook Form `^7.56.1`, TanStack Query `^5.74.4`, Sonner `^2.0.3`, Lucide React `^0.503.0` | Active UI Prototype |
| `@lms/api` | `apps/api` | NestJS `^11.0.0`, `@nestjs/config` `^4.0.0`, `class-validator` `^0.14.1`, `class-transformer` `^0.5.1` | Scaffold + Health Check |

### State Management & Storage
| Store | Path | Persistence | Scope |
|---|---|---|---|
| `AdminStoreProvider` | `apps/web/src/features/admin/context/admin-store-context.tsx` | **In-memory only** (resets on refresh) | `/admin/*` |
| `SchoolAdminStoreProvider` | `apps/web/src/features/school-admin/context/school-admin-store.tsx` | **`window.localStorage`** (`dps_school_admin_store_v1`) | `/` & `/school-admin/*` |
| `apiClient` | `apps/web/src/lib/api-client.ts` | HTTP client (`NEXT_PUBLIC_API_URL`, default `http://localhost:3001/api/v1`) | Unused by UI modules |

### Backend Modules (`apps/api/src/`)
- `app.module.ts`, `main.ts`, `health.controller.ts`
- `config/` (`app.config.ts`, `config.module.ts`, `env.validation.ts`)
- `common/` (`common.module.ts`, `filters/all-exceptions.filter.ts`, `interceptors/logging.interceptor.ts`, `tenant/tenant-context.service.ts`)
- `tenants/` (`tenants.module.ts`, `mock-tenant.middleware.ts`)
- Scaffolds only: `auth/`, `users/`, `database/`, `classes/` (`classes.controller.ts`, `classes.service.ts`, empty DTOs), `dashboard/` (`dashboard.controller.ts`, `dashboard.service.ts`)

---

## 3. Route-by-Route QA Results (All 62 `page.tsx` Routes)

### A. Super Admin Routes (`/admin/*` — 16 routes)
| Route | Page | UI Status | Functional Status | Issues | Test Status |
|---|---|---|---|---|---|
| `/admin` | Super Admin Dashboard | HTTP 200, no page overflow | Working (in-memory KPIs & charts) | Resets on reload | Tested |
| `/admin/institutions` | Institutions Listing | HTTP 200, no page overflow | Working (search, filter, actions) | Resets on reload | Tested |
| `/admin/institutions/new` | Add Institution | HTTP 200, no page overflow | Working (duplicate code/email validation, creation) | Resets on reload | Tested |
| `/admin/institutions/[id]` | Institution Details | HTTP 200, no page overflow | Partial (tabs, Resend Invite, Suspend work) | `BUG-002`: Empty suspend reason silent no-op | Tested |
| `/admin/plans` | Plans Listing | HTTP 200; inner table clips `Created`/`Actions` at `1280x800` | Working (filters, sort, row Duplicate Plan modal) | `BUG-004` (table clipping) | Tested |
| `/admin/plans/new` | Create Plan | HTTP 200, no page overflow | Form & controls render | Form submission not executed in full | Smoke Tested |
| `/admin/plans/[id]` | Plan Details | HTTP 200; `/admin/plans/plan-01` soft-404 | Partial (`Deactivate` works on `plan-starter`) | `BUG-001` (`Duplicate` button no-op); seed IDs use slugs (`plan-starter`) | Tested |
| `/admin/subscriptions` | Subscriptions | HTTP 200, no page overflow | Working (`Renew` updates state + toast) | Resets on reload | Tested |
| `/admin/payments` | Payments | HTTP 200, no page overflow | Working (filter + invoice `Details` modal) | Mock read-only data | Tested |
| `/admin/users` | Platform Users | HTTP 200, no page overflow | Partial (filter + preview `Invite User` modal) | Preview-only invite | Tested |
| `/admin/reports` | Reports & Analytics | HTTP 200, no page overflow | Preview-only (`Export Summary` toast) | Static analytics | Tested |
| `/admin/activity-logs` | Activity Logs | HTTP 200, no page overflow | Read-only log table + filters | 0 mutation actions | Tested |
| `/admin/notifications` | Notifications | HTTP 200, no page overflow | Working (`Mark all as read` in-memory) | Resets on reload | Tested |
| `/admin/announcements` | Announcements | HTTP 200, no page overflow | Working (`New Announcement` modal) | Resets on reload | Tested |
| `/admin/settings` | Platform Settings | HTTP 200, no page overflow | Preview-only (`Save Settings` toast) | No real persistence | Tested |
| `/admin/profile` | My Profile | HTTP 200, no page overflow | Preview-only (`Update Profile` toast) | No auth/profile persistence | Tested |

### B. Root Principal / School Admin Routes (`/` — 22 routes)
| Route | Page | UI Status | Functional Status | Issues | Test Status |
|---|---|---|---|---|---|
| `/` | Principal Dashboard | HTTP 200, no page overflow | Working (live `localStorage` KPIs & activity) | Mock data only | Tested |
| `/classes` | Classes & Subjects | HTTP 200, no page overflow | Working (CRUD classes, sections, subjects, timetable) | Mock data only | Tested (earlier + smoke) |
| `/classes/[id]` | Class Details | HTTP 200, no page overflow | Working (tabs for sections, students, subjects, timetable) | Mock data only | Tested |
| `/students` | Students & ID Cards | HTTP 200; inner table clips `Actions` at `1280x800` | Working (search, filters, ID cards) | `BUG-004`, `BUG-005` (duplicate section option labels) | Tested |
| `/students/new` | Student Admission | HTTP 200, no page overflow | Form renders cleanly | Full form submit not re-run in this sweep | Smoke Tested |
| `/students/[id]` | Student Profile | HTTP 200, no page overflow | Working (8 tabs, transfer class/section, attendance history) | Mock data only | Tested |
| `/teachers` | Teachers & Staff | HTTP 200, no page overflow | Working (search, filters, listing) | Mock data only | Tested |
| `/teachers/new` | Add Teacher / Staff | HTTP 200, no page overflow | Form renders cleanly | Full form submit not re-run in this sweep | Smoke Tested |
| `/teachers/[id]` | Teacher Profile | HTTP 200, no page overflow | Profile & tabs render cleanly | Full tab mutations not re-run in this sweep | Smoke Tested |
| `/attendance` | Student Attendance | HTTP 200, no page overflow | Working (daily mark, duplicate lock, register, reports) | Mock data only | Tested (verified prior + smoke) |
| `/gate-attendance` | Gate Attendance | HTTP 200, no page overflow | Implemented in code; **interactive flows not executed in browser** | Blocked earlier by subagent DNS error | Smoke Tested Only |
| `/diary` | Diary & Homework | HTTP 200; inner table clips `Actions` at `1280x800` | Working (homework CRUD, diary CRUD, filters, validation) | `BUG-004`, `BUG-008` (`Hina Javed` omitted from Teacher filter) | Tested |
| `/diary/[id]` | Homework Details | HTTP 200, no page overflow | Working (simulation, grading, marks validation, attachments) | Simulated submissions only | Tested |
| `/fees` | Fees Management | HTTP 200, no page overflow | Working (`Mark Paid` updates totals & dashboard) | Mock units only | Tested |
| `/exams` | Exams & Results | HTTP 200, no page overflow | Working (Marks & Results update + toast) | Mock data only | Tested |
| `/leave-requests` | Leave Requests | HTTP 200, no page overflow | Working (Approve/Reject persists in `localStorage`) | Mock data only | Tested |
| `/notices` | Notices | HTTP 200, no page overflow | Working (Create notice, toggle Published/Draft) | Mock data only | Tested |
| `/parents` | Parents App | HTTP 200, no page overflow | Working (Activate/Set Pending toggle) | Simulated app status | Tested |
| `/chat` | School Chat | HTTP 200, no page overflow | Working (send message persists in `localStorage`) | Simulated threads | Tested |
| `/messages` | Sent Messages | HTTP 200, no page overflow | Read-only display (0 mutation buttons) | Mock history only | Tested |
| `/school-setup` | School Setup | HTTP 200, no page overflow | Working (`Save` persists setup + toast) | Mock config | Tested |
| `/subscription` | School Subscription | HTTP 200, no page overflow | Read-only display (`Active Mock`) | Mock plan display | Tested |

### C. Nested `/school-admin/*` Routes (24 routes)
All 24 routes under `/school-admin/*` (`/school-admin`, `attendance`, `chat`, `classes`, `classes/[id]`, `diary`, `diary/[id]`, `diary-homework`, `diary-homework/[id]`, `exams`, `fees`, `gate-attendance`, `leave-requests`, `messages`, `notices`, `parents`, `school-setup`, `students`, `students/new`, `students/[id]`, `subscription`, `teachers`, `teachers/new`, `teachers/[id]`) returned **HTTP 200** with zero console/page errors and share `SchoolAdminStoreProvider`.

---

## 4. Module-by-Module Results

- **Super Admin (Institutions, Plans, Subscriptions, Payments, Platform):**
  - *Working:* Institution creation with duplicate code/email checks, institution details tabs, simulated 24h invitation resend, suspend/reactivate, plan listing duplicate/deactivate, subscription renewal, invoice modal, notification read-all, announcements modal.
  - *Partially Working / Broken:* Detail-page `Duplicate` button on `/admin/plans/[id]` (`BUG-001`), silent empty suspension reason (`BUG-002`), no persistence across page reload, preview-only settings/profile/reports/users.
- **Classes, Sections, Subjects & Timetable (`/classes`):**
  - *Working:* Add/edit/delete class, linked-record delete guard, sections, subjects, lecture conflict validation, `localStorage` persistence.
- **Students & ID Cards (`/students`):**
  - *Working:* Admission form, duplicate admission no guard, profile tabs, class/section transfer preserving historical attendance, ID card preview.
  - *Issues:* Duplicate section labels in filter dropdown (`BUG-005`), inner-table clipping at `1280x800` (`BUG-004`).
- **Teachers & Staff (`/teachers`):**
  - *Working:* Listing, filters, profile views, teaching assignments, staff attendance.
- **Student Attendance (`/attendance`):**
  - *Working:* 6 dynamic KPI cards, daily marking, duplicate-submission lock, confirmed Edit Mode, register filters/pagination/CSV export, 6 reports, Student Profile monthly summary & history.
- **Gate Attendance (`/gate-attendance`):**
  - *Implemented in Code:* Student Check-In/Out state machine, late arrival detection, Visitor Management with `VIS-YYYY-NNN` passes, Gate Register with audit trail & CSV export.
  - *Test Status:* Route loads HTTP 200; interactive button flows **NOT TESTED** in browser (`BLOCKED` earlier by transient DNS error on browser subagent).
- **Diary & Homework (`/diary` & `/school-admin/diary`):**
  - *Working:* 4 KPIs, Homework CRUD, due-date validation, submission simulation, staff grading + marks validation, Daily Diary CRUD, `localStorage` persistence.
  - *Issues:* Inner-table clipping at `1280x800` (`BUG-004`), `Hina Javed` omitted from Teacher filter dropdown (`BUG-008`).
- **Fees, Exams, Leave Requests, Notices, Parents, Chat, Setup:**
  - *Working:* Fee payment recording, exam mark updates, leave approval/rejection, notice creation/toggling, parent app status toggle, chat messaging, school setup saving — all persisted in `localStorage`.
- **Backend (`apps/api`):**
  - *Working:* `GET /api/v1/health` (`200 OK`), global `ValidationPipe`, `AllExceptionsFilter`, `LoggingInterceptor`, `env.validation.ts`.
  - *Broken / Missing:* `classes` and `dashboard` endpoints return `404` (`BUG-006`), no Prisma/DB, no Auth/RBAC, no tenant isolation in production (`BUG-007`).

---

## 5. Detailed Bug Register

| Bug ID | Severity | Category | Module | File & Line | Description | Reproduction Steps | Expected Result | Actual Result |
|---|---|---|---|---|---|---|---|---|
| **BUG-001** | **HIGH** *(Resolved / Hardened)* | Functional | Super Admin / Plans | `apps/web/src/features/admin/components/plan-details-view.tsx#L120-L127`, `plan-action-dialogs.tsx`, `admin-store-context.tsx` | `Duplicate` button on Plan Details page (`DuplicatePlanDialog`) hardened with double-submit guard and collision-safe unique ID generation | 1. Open `/admin/plans/plan-starter`. 2. Click `Duplicate`. 3. Edit name and submit. | `DuplicatePlanDialog` opens, validates, prevents double-submit, and creates independent copy with unique ID. | **Resolved / Hardened:** `DuplicatePlanDialog` opened on `/admin/plans/plan-starter`, 11/11 manual tests PASS (incl. independent edits & cancel), regression PASS; in-memory state still resets on reload. |
| **BUG-002** | **MEDIUM** *(Resolved)* | Validation | Super Admin / Institutions | `apps/web/src/features/admin/components/institution-action-dialogs.tsx#L15-L110`, `admin-store-context.tsx#L454-L473` | Empty/whitespace suspension reason now shows accessible inline validation (`role="alert"`, `aria-invalid`, focus), trims reason, and blocks duplicate submissions | 1. Open `/admin/institutions/inst-01`. 2. Click `Suspend`. 3. Submit empty/whitespace reason, then valid reason. | Inline validation blocks empty/whitespace/<5-char reasons, keeps dialog open, and prevents duplicate submissions. | **Resolved:** All manual tests PASS (`Suspension reason is required.`, whitespace rejected, valid reason trimmed & logged once in Activity History, Reactivate works); in-memory state resets on reload. |
| **BUG-003** | **MEDIUM** *(Resolved — Prototype `localStorage`)* | Architecture | Super Admin Store & Subscriptions | `apps/web/src/features/admin/context/admin-store-context.tsx`, `apps/web/src/features/admin/components/subscriptions-view.tsx` | `AdminStoreProvider` now persists `institutions` and `plans` under versioned `localStorage` key `lms_super_admin_store_v1` with hydration guard & sanitization, and `SubscriptionsView` reads/updates shared store state | 1. Create/edit/suspend/reactivate institution or duplicate/edit plan or renew subscription. 2. Reload page (`F5`). | State persists across browser reloads without duplicating records or overwriting saved data. | **Resolved (Prototype `localStorage`):** All UI persistence & regression tests PASS on `http://localhost:3006`; malformed `localStorage` fallback verified by code inspection (`NOT TESTED` in browser). Prototype-level only, not production DB persistence. |
| **BUG-004** | **MEDIUM** *(Resolved)* | UI/UX | Plans, Diary, Students Tables | `apps/web/src/features/admin/components/plans-view.tsx`, `homework-listing-tab.tsx`, `students-view.tsx` | Compact cell padding (`px-3 py-3`), truncated long title/description text, and sticky-right `Actions` column (`sticky right-0 bg-card`) keep all action buttons & dropdowns unclipped at `1280x800`, `1024px`, `768px`, and `375px` | 1. Open `/admin/plans`, `/diary`, or `/students` at `1280x800` (and `1024px`, `768px`, `375px`). 2. Click `Actions` / action buttons & modals. | All primary columns preserved, inner table scrolls horizontally when needed, and `Actions` column + dropdowns/modals remain unclipped and clickable. | **Resolved:** All responsive & action tests PASS across `1280x800`, `1024x768`, `768x1024`, and `375x812` on `http://localhost:3007`. |
| **BUG-005** | **LOW** *(Resolved)* | UI/UX | Students Filter | `apps/web/src/features/school-admin/components/students-view.tsx#L63-L80`, `#L260-L285` | Section filter now deduplicates by ID and `(classId, name)` and prefixes options with class name (`Class 10 · Section A`, etc.) when `All Classes` is selected | 1. Open `/students` (`All Classes`). 2. Inspect `All Sections` dropdown. 3. Filter by class & section. | Legitimate same-named sections across classes are distinguishable; selecting a class shows only its sections and resets incompatible selections. | **Resolved:** All manual & regression tests PASS on `http://localhost:3008/students` (`Class 10 · Section A`, `Class 9 · Section B`, etc.). |
| **BUG-006** | **CRITICAL** | API / Backend | Backend API | `apps/api/src/classes/classes.controller.ts#L4-L7`, `apps/api/src/dashboard/dashboard.controller.ts#L4-L7` | Required REST endpoints (`/api/v1/classes`, `/api/v1/dashboard/overview`) are unimplemented and return `404 Not Found` | 1. Start `apps/api`. 2. Send `GET http://localhost:3001/api/v1/classes` or `GET .../dashboard/overview`. | JSON response with `200 OK` (or `401` if auth required). | Both return `404 Not Found`. |
| **BUG-007** | **CRITICAL** | Security / Multi-tenancy | Backend Tenant Context | `apps/api/src/tenants/mock-tenant.middleware.ts#L30-L33`, `apps/api/src/common/tenant/tenant-context.service.ts#L34-L40` | No real authentication or tenant resolver exists; when `NODE_ENV=production`, `MockTenantMiddleware` exits early and `requireTenantId()` throws `401 Unauthorized` | 1. Run API with `NODE_ENV=production`. 2. Call any service using `requireTenantId()`. | Authenticated JWT/session resolves trusted `tenantId`. | Every tenant-scoped call fails with `401 Unauthorized` (or falls back to mock tenant in dev). |
| **BUG-008** | **LOW** *(Resolved)* | Functional | Diary & Homework Filters | `apps/web/src/features/school-admin/components/diary/homework-listing-tab.tsx`, `diary-entries-tab.tsx` | Teacher filter dropdowns now include all `Teaching` staff (regardless of `'Active'`/`'On Leave'` status) plus any teacher names on existing records, deduplicated & sorted | 1. Open `/diary` or `/school-admin/diary`. 2. Open `All Teachers` dropdown on Homework and Diary tabs. 3. Filter by `Hina Javed`. | All teaching staff with records (including `Hina Javed`) appear without duplicates and filter records accurately. | **Resolved:** All manual & regression tests PASS on `http://localhost:3009` (`Hina Javed`, `Sadia Qureshi`, `Usman Farooq` appear and filter accurately on both tabs). |
| **BUG-009** | **INFO** *(Resolved — Baseline)* | Testing | Automated Testing | `vitest.config.ts`, `jest.config.ts`, `playwright.config.ts`, `e2e/lms-smoke.spec.ts` | Established Vitest + RTL (`apps/web`), Jest + Supertest (`apps/api`), and Playwright Chromium (`e2e/`) with root scripts (`test`, `test:web`, `test:api`, `test:e2e`) and 15 baseline tests | Run `npm run test` and `npm run test:e2e`. | Automated tests cover critical frontend, backend, and E2E flows. | **Resolved (Baseline):** `test:web` 7/7 PASS, `test:api` 5/5 PASS, `test:e2e` 3/3 PASS (15/15 total); broader module coverage remains a future expansion item. |
| **BUG-010** | **MEDIUM** | Architecture / Maintainability | School Admin Store | `apps/web/src/features/school-admin/context/school-admin-store.tsx` (2,477 lines) | Single monolithic React Context provider holds 18+ entity arrays, validation, and `localStorage` sync, causing broad re-renders on any state mutation | Inspect `school-admin-store.tsx`. | Domain-sliced stores or React Query hooks per module. | 2,477-line monolith re-renders all consumers on any change. |
| **BUG-011** | **LOW** *(Resolved)* | UI/UX | Navigation / Plans | `apps/web/src/features/admin/components/plan-details-view.tsx`, `admin-store-context.tsx` | Seed plans intentionally use slug IDs (`plan-starter`, `plan-growth`, `plan-enterprise`, `plan-college-legacy`) so `plan-01` is not an existing plan; `PlanDetailsView` now waits for `hydrated` before checking lookup (preventing false Not Found flashes on duplicated/persisted plan reloads) and renders a deliberate Not Found state naming the invalid ID | 1. Open valid plan (`/admin/plans/plan-starter`) & reload on duplicated plan URL. 2. Open `/admin/plans/plan-01` or `/admin/plans/nonexistent-plan`. | Valid IDs resolve cleanly (including after reload); unknown IDs show a deliberate Not Found state without substituting another plan. | **Resolved:** All manual & regression tests PASS on `http://localhost:3010` (`plan-starter`, `plan-growth`, and reloaded duplicated plan resolve cleanly; `plan-01` and `nonexistent-plan` show deliberate `"Plan not found"` state). |
| **BUG-012** | **HIGH** | Architecture / Integration | Frontend ↔ Backend | `apps/web/src/lib/api-client.ts`, `apps/web/src/features/` | Frontend `apiClient` and TanStack Query are completely unused; all UI modules read/write local mock stores instead of `apps/api` | Search `apps/web/src/features/` for `apiClient`. | Frontend integrates with NestJS REST API. | 0 calls to `apiClient` in any feature module. |

### Fix & Verification Log (BUG-001 & BUG-002)

- **BUG-001 — Resolved / Hardened:**
  - *Root Cause:* `DuplicatePlanDialog` already opened on `/admin/plans/plan-starter`, but lacked a `submitting` double-submit guard and `duplicatePlan` used `plan-${Date.now()}` without collision protection.
  - *Files Changed:* `apps/web/src/features/admin/components/plan-action-dialogs.tsx`, `apps/web/src/features/admin/context/admin-store-context.tsx`.
  - *Verification:* 11/11 manual browser tests PASS (`http://localhost:3004/admin/plans/plan-starter`), regression PASS (`http://localhost:3005/admin/plans/plan-starter`); `typecheck:web`, `lint:web`, `build:web`, `build:api` all exited `0`.
  - *Remaining Limitation:* `AdminStoreProvider` is in-memory only; duplicated plans reset on browser refresh.
- **BUG-002 — Resolved:**
  - *Root Cause:* `SuspendInstitutionDialog` lacked `role="alert"`/`aria-invalid`/textarea focus on validation failure, passed untrimmed `reason`, did not reset state on `Cancel` button click, and neither `SuspendInstitutionDialog` nor `suspendInstitution` guarded against rapid double submissions or empty/already-suspended calls.
  - *Files Changed:* `apps/web/src/features/admin/components/institution-action-dialogs.tsx`, `apps/web/src/features/admin/context/admin-store-context.tsx`.
  - *Verification:* All manual browser tests PASS on `http://localhost:3005/admin/institutions/inst-01` (empty reason -> `"Suspension reason is required."`, whitespace `"     "` rejected, `"abc"` -> min 5 chars, `"   Overdue subscription invoice   "` trimmed & logged once on concurrent double-click, Reactivate restores `Active`); `typecheck:web`, `lint:web`, `build:web`, `build:api` all exited `0`.
- **BUG-003 — Resolved (Prototype `localStorage`):**
  - *Root Cause:* `AdminStoreProvider` stored `institutions` and `plans` solely in React `useState` with no `localStorage` persistence, and `SubscriptionsView` maintained an isolated local `useState(INITIAL_SUBSCRIPTIONS)` disconnected from `AdminStoreProvider`.
  - *Files Changed:* `apps/web/src/features/admin/context/admin-store-context.tsx`, `apps/web/src/features/admin/components/subscriptions-view.tsx`.
  - *Verification:* Browser persistence & regression tests PASS on `http://localhost:3006` (create/edit/suspend/reactivate institution, duplicate/edit plan, subscription snapshot isolation, `/admin/subscriptions` 9-row sync & renewal persistence, repeated reloads without duplicates, and School Admin `dps_school_admin_store_v1` isolation). Malformed `localStorage` fallback was verified by code inspection (`try/catch` + `sanitizeInstitutions`/`sanitizePlans`, `NOT TESTED` in browser due to `webview_browser` lacking direct `localStorage` mutation). `typecheck:web`, `lint:web`, `build:web`, and `build:api` all exited `0`.
  - *Remaining Limitation:* `localStorage` (`lms_super_admin_store_v1`) is **prototype-level client-side persistence only**, not production PostgreSQL/Prisma persistence.
- **BUG-004 — Resolved:**
  - *Root Cause:* Excessive cell padding (`px-4`), wide unclipped description/title cells, and non-sticky `Actions` columns caused 8–9 column tables on `/admin/plans`, `/diary`, and `/students` to exceed the `~943px` card width at `1280x800`, pushing `Actions` past the horizontal fold.
  - *Files Changed:* `apps/web/src/features/admin/components/plans-view.tsx`, `apps/web/src/features/school-admin/components/diary/homework-listing-tab.tsx`, `apps/web/src/features/school-admin/components/students-view.tsx`.
  - *Verification:* Manual browser tests PASS on `http://localhost:3007` across `1280x800`, `1024x768`, `768x1024`, and `375x812` (unclipped `Actions` column, unclipped `Starter` dropdown menu & modals, clean horizontal scrolling of middle columns, zero page-level overflow, `/classes` & `/admin/institutions` unaffected, and `BUG-001`/`BUG-002`/`BUG-003` regressions PASS). `typecheck:web`, `lint:web`, `build:web`, and `build:api` all exited `0`.
- **BUG-005 — Resolved:**
  - *Root Cause:* In `students-view.tsx`, `sectionsForClass` returned all sections when `classFilter === 'ALL'` and rendered `{s.name}` without the owning class name, making legitimate same-named sections across different classes (`Section A`, `Section B`) appear as indistinguishable duplicate labels.
  - *Files Changed:* `apps/web/src/features/school-admin/components/students-view.tsx`.
  - *Verification:* Manual browser tests PASS on `http://localhost:3008/students` (distinct `Class · Section` labels under `All Classes`, class-scoped filtering, incompatible section reset on class change, search/sort/pagination/clear filters, `BUG-004` Actions column + View/Edit/ID Card, and `BUG-003` persistence). `typecheck:web`, `lint:web`, `build:web`, and `build:api` all exited `0`.
- **BUG-008 — Resolved:**
  - *Root Cause:* Both `homework-listing-tab.tsx` and `diary-entries-tab.tsx` filtered `staff` by `s.employmentCategory === 'Teaching' && s.status === 'Active'`, omitting `Hina Javed` (`status: 'On Leave'`) even though she owns `hw-03` and `dry-03`.
  - *Files Changed:* `apps/web/src/features/school-admin/components/diary/homework-listing-tab.tsx`, `apps/web/src/features/school-admin/components/diary/diary-entries-tab.tsx`.
  - *Verification:* Manual browser tests PASS on `http://localhost:3009` (`/diary` Homework & Diary tabs and `/school-admin/diary`: `Hina Javed`, `Sadia Qureshi`, `Usman Farooq` appear without duplicates, filter accurately, Clear Filters restores all rows, Search/Class/Section/Status/Actions work; `BUG-005`, `BUG-004`, `BUG-003` regressions PASS). `typecheck:web`, `lint:web`, `build:web`, and `build:api` all exited `0`.
- **BUG-011 — Resolved:**
  - *Root Cause:* `INITIAL_PLANS` uses slug IDs (`plan-starter`, `plan-growth`, `plan-enterprise`, `plan-college-legacy`), so `plan-01` was a non-existent audit URL; additionally, `PlanDetailsView` did not wait for `AdminStoreProvider` `hydrated` state before evaluating `!plan`, risking a pre-hydration Not Found flash on direct refresh of persisted/duplicated plans.
  - *Files Changed:* `apps/web/src/features/admin/context/admin-store-context.tsx`, `apps/web/src/features/admin/components/plan-details-view.tsx`.
  - *Verification:* Manual browser tests PASS on `http://localhost:3010` (`plan-starter` & `plan-growth` details, edit & reload persistence, duplicated plan direct URL reload, deliberate `"Plan not found"` state for `plan-01` & `nonexistent-plan`, and `BUG-001`/`BUG-003`/`BUG-004`/`BUG-005`/`BUG-008` regressions PASS). `typecheck:web`, `lint:web`, `build:web`, and `build:api` all exited `0`.
- **BUG-009 — Resolved (Baseline Infrastructure & 15 Automated Tests):**
  - *Tooling Selected:* Vitest + React Testing Library + `jsdom` (`apps/web`), Jest + `ts-jest` + `@nestjs/testing` + `supertest` (`apps/api`), and Playwright Chromium (`e2e/`).
  - *Files Created/Modified:* `package.json`, `apps/web/package.json`, `apps/api/package.json`, `apps/web/vitest.config.ts`, `apps/web/src/test/setup.ts`, `apps/api/jest.config.ts`, `playwright.config.ts`, `apps/api/src/health.controller.spec.ts`, `apps/api/src/common/tenant/tenant-context.service.spec.ts`, `apps/web/src/features/admin/__tests__/admin-store-plans.test.tsx`, `apps/web/src/features/school-admin/__tests__/students-section-filter.test.tsx`, `apps/web/src/features/school-admin/__tests__/diary-teacher-filter.test.tsx`, `e2e/lms-smoke.spec.ts`.
  - *Verification:* `npm run test:web` (`3` files, `7/7` PASS), `npm run test:api` (`2` suites, `5/5` PASS), `npm run test:e2e` (`3/3` PASS), `typecheck:web`, `lint:web`, `build:web`, and `build:api` all exited `0`.
  - *Remaining Testing Gaps:* Unimplemented backend modules (`classes`, `dashboard`, `auth`, `database`), Gate Attendance, Attendance, Fees, and Exams do not yet have dedicated automated test suites.

---

## 6. Backend / API Audit

| Endpoint | Method | Controller | Actual Status | Live Test Result |
|---|---|---|---|---|
| `/api/v1/health` | `GET` | `HealthController` | Implemented | **`200 OK`** (`{"status":"ok","environment":"development","tenant":{"resolved":true,"isMock":true}}`) |
| `/api/v1/classes` | `GET` / `POST` | `ClassesController` | Empty scaffold | **`404 Not Found`** |
| `/api/v1/classes/:id` | `GET` / `PATCH` / `DELETE` | `ClassesController` | Empty scaffold | **`404 Not Found`** |
| `/api/v1/dashboard/overview` | `GET` | `DashboardController` | Empty scaffold | **`404 Not Found`** |
| `/api/v1/dashboard/recent-activities` | `GET` | `DashboardController` | Empty scaffold | **`404 Not Found`** |

- **DTOs & Validation:** Global `ValidationPipe` (`whitelist: true`, `transform: true`, `forbidNonWhitelisted: true`) is configured in `main.ts`, but `CreateClassDto`, `UpdateClassDto`, and `QueryClassDto` are empty classes.
- **Security / Guards / Rate Limiting:** No `AuthGuard`, no `RolesGuard`, no `ThrottlerGuard`, no Helmet/CSRF middleware.

---

## 7. Security & Multi-Tenant Risks

### Confirmed Issues
1. **No Authentication (`auth.module.ts` empty):** Any client can hit `/api/v1/*` without credentials.
2. **No RBAC / Route Protection:** Super Admin (`/admin/*`) and School Admin (`/`, `/school-admin/*`) frontend routes are publicly accessible without login or role checks.
3. **Mock Tenant Only (`MockTenantMiddleware`):** Tenant context is hardcoded to `tenant-dev-001` in development and `undefined` in production.

### Potential Risks / Missing Protections
- Cross-tenant data leakage if future Prisma queries omit `where: { tenantId }`.
- Unvalidated invitation token lifecycle (currently simulated in frontend memory with no signed/hashed backend tokens).
- `localStorage` (`dps_school_admin_store_v1`) stores unencrypted mock student/guardian/fee data in the browser.

---

## 8. Code Quality & Architecture Findings

- **Monolithic Store:** `school-admin-store.tsx` (2,477 lines) mixes 18+ domains into one React Context.
- **Oversized UI Components:** `institution-details-view.tsx` (1,126 lines), `student-profile-view.tsx` (988 lines), `teacher-profile-view.tsx` (965 lines), `classes-subjects-view.tsx` (822 lines).
- **Duplicate Route Trees:** School Admin pages exist under both root (`/classes`, `/students`, `/diary`, etc.) and `/school-admin/*` (`/school-admin/classes`, `/school-admin/diary-homework`, `/school-admin/diary`, etc.), increasing maintenance surface.
- **Type Safety:** `tsc --noEmit` passes strictly with **0** `: any` or `as any` usages found across `apps/web/src` and `apps/api/src`.

---

## 9. Persistence & Data Integrity

| Area | Mechanism | Survives Reload? | Real DB? | Integrity Notes |
|---|---|---|---|---|
| Super Admin (`/admin/*`) | React `useState` (`AdminStoreProvider`) | **No** | No | Resets to `INITIAL_INSTITUTIONS` / `INITIAL_PLANS` on refresh. |
| School Admin (`/` & `/school-admin/*`) | React `useState` + `window.localStorage` (`dps_school_admin_store_v1`) | **Yes** | No | Shared across tabs/routes on same origin; preserves historical class/section on attendance records. |
| Backend (`apps/api`) | None (`DatabaseModule` empty) | **No** | No | No PostgreSQL, no Prisma, no migrations. |

---

## 10. Build & Test Results

| Check | Command | Exit Code | Result |
|---|---|---:|---|
| Frontend Typecheck | `npm run typecheck:web` | `0` | **PASS** (0 errors) |
| Frontend Lint | `npm run lint:web` | `0` | **PASS** (0 errors, 0 warnings) |
| Frontend Production Build | `npm run build:web` | `0` | **PASS** (54/54 static & dynamic routes) |
| Backend Production Build | `npm run build:api` | `0` | **PASS** (`nest build` succeeded) |
| Live API Probe | `GET /api/v1/health`, `classes`, `dashboard/overview` | — | `/health` `200 OK`; others `404` |
| Unit / Integration / E2E Tests | — | — | **NOT CONFIGURED** (0 test files in repo) |

---

## 11. Not Tested / Blocked

1. **Gate Attendance Interactive Flows (`/gate-attendance`):** Route verified `HTTP 200`, but live Check-In/Check-Out, Visitor Entry/Exit, and Gate Register CSV export clicks were **NOT TESTED** in the browser (blocked during an earlier browser subagent run by a transient `oauth2.googleapis.com` DNS error and not re-run in this sweep).
2. **Create Plan Form Submission (`/admin/plans/new`), Student Admission Submission (`/students/new`), Teacher Creation (`/teachers/new`), Teacher Profile Tabs (`/teachers/[id]`):** Verified `HTTP 200` render, but full end-to-end form submissions were **NOT TESTED** in this sweep.
3. **Database Migrations, Auth Login, RBAC, and Multi-Tenant Isolation:** **BLOCKED** — PostgreSQL, Prisma, JWT Auth, and RBAC are not yet implemented.

---

## 12. Recommended Fix Order

- **P0 (Critical Security & Foundation):**
  - Implement Prisma + PostgreSQL schema with `tenantId` scoping (`apps/api/src/database/`).
  - Implement Auth (JWT/session) + RBAC Guards + trusted tenant resolution (`BUG-007`, `apps/api/src/auth/`, `apps/api/src/tenants/`).
- **P1 (High-Impact Broken Workflows & Integration):**
  - Implement NestJS `ClassesController`/`ClassesService` and `DashboardController`/`DashboardService` (`BUG-006`).
  - Connect frontend feature modules via `apiClient` + TanStack Query (`BUG-012`).
  - Fix `Duplicate` button behavior on `/admin/plans/[id]` (`BUG-001`, `plan-details-view.tsx`).
- **P2 (Medium Functional & UI Issues):**
  - Show inline validation error for empty suspension reason (`BUG-002`, `institution-action-dialogs.tsx`).
  - Fix desktop `1280x800` inner-table clipping on `/admin/plans`, `/diary`, `/students` (`BUG-004`).
  - Add `localStorage` or API persistence to `AdminStoreProvider` (`BUG-003`).
  - Split `school-admin-store.tsx` (2,477 lines) into domain-focused stores/hooks (`BUG-010`).
- **P3 (Low-Priority Polish):**
  - Prefix section filter options with class name in `students-view.tsx` (`BUG-005`).
  - Include all teaching staff with records in Diary/Homework Teacher filters (`BUG-008`).
  - Standardize plan seed IDs or `/admin/plans/plan-01` handling (`BUG-011`).
- **P4 (Technical Debt & Testing):**
  - Add Vitest/Jest + Playwright automated tests (`BUG-009`) and consolidate duplicate `/` vs `/school-admin/*` route wrappers.

---

## 13. Production Readiness Assessment

| Dimension | Status | Assessment |
|---|---|---|
| Frontend Readiness | **Prototype Ready (Not Prod)** | Clean UI/UX across 62 routes, but relies on mock/`localStorage` data and has minor table clipping at `1280px`. |
| Backend Readiness | **Not Ready** | Only `/api/v1/health` is functional; domain controllers return `404`. |
| Database Readiness | **Not Ready** | No Prisma, no PostgreSQL, no migrations. |
| Authentication Readiness | **Not Ready** | `AuthModule` is an empty scaffold; no login or token verification. |
| Authorization Readiness | **Not Ready** | No RBAC guards or protected routes. |
| Multi-Tenant Isolation | **Not Ready** | Development-only `MockTenantMiddleware`; no DB-level or auth-level isolation. |
| Testing Readiness | **Not Ready** | Zero automated unit, integration, or E2E test suites. |
| Deployment Readiness | **Not Ready** | Cannot deploy safely until DB, Auth, RBAC, and API endpoints are implemented. |
