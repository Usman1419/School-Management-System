# Final System Architecture Confirmation — One Backend, Two Systems, Three School Panels

**Date:** 2026-12-26  
**Mode:** Analysis Only (zero code, schema, migrations, routes, UI, or configuration modified)  
**Authoritative Inputs:**
- `DEVELOPER GUIDE v3 FINAL — School SaaS A to Z`
- `Two-System Architecture Specification ("One Backend, Two Doors")` (`docs/ARCHITECTURE_TWO_SYSTEMS_SPEC.md`)
- `docs/ORIGINAL_PROJECT_DOCUMENTATION_ANALYSIS.md`
- `docs/DOCUMENTATION_CONFLICTS_AND_DECISIONS.md`
- `docs/PHASE_1_DECISIONS_AND_SCHEMA_CHANGE_PLAN.md`
- `docs/PHASE_1_DATABASE_IMPLEMENTATION.md`
- Actual repository inspection (`apps/api/src/*`, `apps/api/prisma/schema.prisma`, `apps/web/src/app/*`)

---

## 1. Confirmation: One Shared Backend Only

The architecture uses **exactly ONE backend application, ONE PostgreSQL database, and ONE codebase**:
- **Single NestJS 11 Application (`apps/api`):** Entrypoint `apps/api/src/main.ts` with global prefix `/api/v1`, global `ValidationPipe` (`whitelist: true`, `transform: true`, `forbidNonWhitelisted: true`), `AllExceptionsFilter`, and `LoggingInterceptor`.
- **Single PostgreSQL Database (`apps/api/prisma/schema.prisma`):** Shared `DatabaseModule` (`PrismaService`) serving both System 1 (School) and System 2 (Owner / Super Admin).
- **Single Authentication & Tenancy Infrastructure:** Shared `AuthModule` (`User`, `Role`, `UserRole`, `RefreshToken`, `AuditLog`) and `TenantContextService` (`AsyncLocalStorage` in `apps/api/src/common/tenant/tenant-context.service.ts`).
- **No Separate Backend:** Neither System 1 nor System 2 runs a separate API server or separate database.

---

## 2. Separation of the Two Systems ("Two Doors")

| Dimension | System 1: School System (Client Product) | System 2: Owner / Super Admin System (Remote Control) |
|---|---|---|
| **Audience** | Client Schools & Colleges (`PRINCIPAL`, `TEACHER`, `PARENT`, `STAFF`) | SaaS Software Owner (`OWNER` only) |
| **Login Door** | `POST /api/v1/auth/login` (rejects `OWNER` accounts) | Dedicated unlinked Owner login `POST /api/v1/auth/owner/login` (accepts `OWNER` only) |
| **API Namespace** | `/api/v1/school/*` (or domain routes like `/api/v1/classes`, `/api/v1/students`, `/api/v1/attendance`, etc.) | `/api/v1/admin/*` |
| **Frontend Routes** | `/`, `/school-admin/*`, plus future `/teacher/*`, `/parent/*` | `/admin/*` (`apps/web/src/app/admin/layout.tsx`) |
| **Visibility Rule** | Zero links, buttons, or references to `/admin` anywhere in School login, sidebars, headers, footers, or error pages | Unlinked from School UI; Next.js `middleware.ts` + server layout check block non-Owners |
| **Tenancy Scope** | Strictly `tenantId`-scoped (`TenantStatusGuard` requires `Tenant.status === ACTIVE`) | Platform-wide (`UserRole.tenantId IS NULL`), manages `Tenant`, `Plan`, `Subscription`, `SubscriptionPayment`, `SchoolRequest` |

---

## 3. Separation of the Three School Panels

1. **Principal Panel — Desktop (`PRINCIPAL`, plus explicitly scoped `STAFF`):**
   - **Routes:** Existing `/` and `/school-admin/*` views.
   - **Scope:** Full school management within `tenantId` (Dashboard + "Waiting for you" queue, Gate Attendance, Attendance Register, Diary, Leave Approvals, Notices, Students + Excel import + ID cards, Parents App, Teachers/Staff, Fees/Invoices/Receipts, Exams/Marks/Result cards, Chat + read-only teacher-parent monitoring + Sent Messages, School Setup/WhatsApp, and **read-only Subscription + Payment Screenshot upload**).
   - **`STAFF` Subtype Separation:**
     - `STAFF (GUARD)`: Restricted exclusively to Gate Attendance (`gate_scan` arrival/departure + gate student lookup).
     - `STAFF (OFFICE)`: Explicitly scoped front-office endpoints only; **no** access to School Setup, Staff CRUD/password regeneration, Subscription, or Principal chat read-only audit.
2. **Teacher Panel — Mobile-First (`TEACHER`):**
   - **Routes:** Dedicated future `/teacher/*` routes with mobile bottom navigation (`Today`, `Attendance`, `Chat`, `Diary`, `More`).
   - **Backend Scope:** Every query and mutation enforces `TeacherAssignment` (`tenantId` + `teacherUserId` + `classId`/`sectionId?`/`subjectId`). Teachers cannot access Fees, Admissions, Staff CRUD, School Setup, Subscription, or Leave Approvals.
3. **Parent Panel — Mobile-First (`PARENT`):**
   - **Routes:** Dedicated future `/parent/*` routes with mobile bottom navigation (`Home`, `Chat`, `Diary`, `Fees`, `More`) and a persistent **Child Switcher**.
   - **Backend Scope:** Every query and mutation enforces `Student.parentUserId === currentUser.id` AND `student.tenantId === currentTenantId`. Parents have zero edit access to academic/fee records and cannot view other children or other schools.

---

## 4. Roles, Permissions & Tenant Isolation

- **Canonical Roles (`RoleCode` in `schema.prisma`):** `OWNER`, `PRINCIPAL`, `TEACHER`, `PARENT`, `STAFF` (`StaffType`: `OFFICE` | `GUARD`). `Student` is a domain record only (no login portal).
- **Guard Pipeline (Every Protected Request):**
  1. `JwtAuthGuard`: Verifies signed JWT/session, validates active `User` (`deletedAt IS NULL`, `status === ACTIVE`), and populates `TenantContextService` from the verified token/session (never from client body, query, or untrusted headers).
  2. `RolesGuard`: Verifies `@Roles(...)` (and `@StaffTypes(...)` where applicable).
  3. `TenantStatusGuard` (School System): Verifies `Tenant.status === ACTIVE` (and `deletedAt IS NULL`). Suspending a school immediately returns `403 Forbidden` across Principal, Teacher, Parent, and Staff sessions while preserving all database records.
  4. **Service/Repository Scoping:** Every school-owned Prisma query filters by `tenantId = tenantContext.requireTenantId()` plus role-level ownership (`TeacherAssignment` for Teachers; `parentUserId` for Parents).

---

## 5. Protection of Owner-Only APIs

1. **Authentication Separation:** School login rejects `OWNER`; Owner login requires `RoleCode.OWNER` with `tenantId === null`.
2. **Backend Route Guards:** Every controller under `/api/v1/admin/*` enforces `JwtAuthGuard` + `RolesGuard(RoleCode.OWNER)` + `tenantId === null` check. Any `PRINCIPAL`, `TEACHER`, `PARENT`, or `STAFF` token receives `403 Forbidden`; unauthenticated requests receive `401 Unauthorized`.
3. **Frontend Server-Side Enforcement:** Next.js `middleware.ts` and `/admin/layout.tsx` verify an authenticated `OWNER` session before rendering `/admin/*` (preventing data or UI leakage even if a user guesses `/admin`).
4. **Audit Trail:** All Owner actions (school request approval/rejection, payment screenshot approval/rejection, suspension/reactivation) write immutable `AuditLog` entries.

---

## 6. Login Tabs & New School Requests

- **Login Tabs (Mode A):**
  - The `Management / Teacher / Parent` tabs on the public login screen are a **UI hint only**.
  - `POST /api/v1/auth/login` looks up the global `User` by `email` or `mobile` (`deletedAt IS NULL`), verifies `passwordHash`, and loads active `UserRole` memberships.
  - The **database `UserRole`** (not the clicked tab) determines the target panel.
  - If the user has active memberships in **multiple schools**, password verification succeeds and returns a short-lived selection token + `availableTenants[]` so the user selects their school post-password (preserving Mode A's no-school-selector-before-login flow).
- **New School Requests (Flow A):**
  - Public `POST /api/v1/public/school-requests` creates a `SchoolRequest` (`status = PENDING`).
  - Owner reviews in `/admin`: **Approve** runs a single Prisma `$transaction` creating `Tenant`, `TenantSettings`, `User` (Principal), `UserRole(PRINCIPAL)`, and marking the request `APPROVED`; **Reject** marks `REJECTED` with a reason and creates no tenant.

---

## 7. Implementation Plan for Required Business Workflows

1. **Diary → Parent Notification → Principal Sent Log & Dashboard:**
   - Teacher/Principal `POST /api/v1/diary` validates `TeacherAssignment` (if Teacher) → saves `DiaryEntry` → dispatches in-app `Notification` + `SentMessage` per enrolled student's parent (+ optional WhatsApp mirror) → emits realtime `diary:created` event updating Principal's Sent Messages & Dashboard.
2. **Gate QR Scan → Parent Arrival/Departure Notification:**
   - Guard/Principal `POST /api/v1/gate-attendance/scan` accepts QR (`studentCode` only in QR payload), USB wedge, or manual ID → guards against duplicate consecutive scans → records `GateScan(ARRIVED | LEFT)` and marks late if past `TenantSettings.attendanceCutoffTime` (`late_after`) → dispatches arrival/departure notification + `SentMessage` → emits realtime `gate:scanned`.
3. **Parent Leave Application → Principal Approval → Attendance Register Sync:**
   - Parent `POST /api/v1/leaves` (scoped to `parentUserId`) creates `LeaveRequest(PENDING)` → Principal `PATCH /api/v1/leaves/:id/decision` inside `$transaction`: on `APPROVED`, upserts `Attendance(status = LEAVE, source = LEAVE)` for each school day in `[fromDate, toDate]`; on `REJECTED`, notifies parent without modifying `Attendance` → emits `leave:updated` & `attendance:updated`.
4. **Fee Invoice → Parent Payment → Principal Collection → Receipt:**
   - Principal generates idempotent monthly `FeeInvoice` (`unique(studentId, month)`). Parent views due/instructions and submits payment screenshot; Principal collects/confirms `FeePayment` with unique `receiptNo` → notifies parent with receipt + emits `fee:receipt`.
5. **Published Exam Results → Parent Notification:**
   - Marks entered while `Exam.status = DRAFT` are hidden from Parents at the API layer. When Principal publishes (`status = PUBLISHED`), parent result endpoints unlock with calculated grade bands and class rank, and `Notification` + `SentMessage` are dispatched.
6. **Principal Read-Only Monitoring of Teacher-Parent Chats:**
   - `GET /api/v1/chat/conversations/:id` allows `PRINCIPAL` to read teacher-parent threads (writing an `AuditLog` read entry), while `POST /api/v1/chat/conversations/:id/messages` **rejects (`403`)** any Principal write attempt into a teacher-parent thread on the server.
7. **Phone Number Privacy:**
   - Driven by `TenantSettings` privacy flag (default hidden): API response serializers strip/mask parent and teacher phone numbers from `TEACHER` and `PARENT` payloads by default.
8. **Immediate Cross-Panel Updates:**
   - Achieved via realtime WebSocket/SSE events paired with TanStack Query cache invalidation.

---

## 8. Realtime Updates Architecture

- **Mechanism:** Single NestJS WebSocket Gateway (`@nestjs/websockets` / Socket.IO) or SSE stream authenticated via the same JWT/session infrastructure.
- **Room Isolation:** On connect, sockets are joined strictly server-side to authorized rooms (`tenant:{tenantId}:role:PRINCIPAL`, `tenant:{tenantId}:user:{userId}`), never trusting client-supplied room names.
- **Behavior:** Mutations emit domain events (`diary:created`, `attendance:updated`, `gate:scanned`, `leave:updated`, `fee:receipt`, `exam:published`, `chat:message`, `notification:created`) so authorized panels refresh TanStack Query caches and unread badges immediately without page reload.

---

## 9. Readiness of Current Architecture & Schema

- **What Current Architecture & Phase 1 Schema Already Support:**
  - Single NestJS modular monolith (`apps/api`) with `DatabaseModule`, `TenantsModule`, `AuthModule`, `UsersModule`, `ClassesModule`, `DashboardModule`, `AllExceptionsFilter`, `LoggingInterceptor`, and `TenantContextService`.
  - Phase 1 `schema.prisma` + `20261226151000_phase1_schema_corrections` already implement global `User` (optional `email`/`mobile`, `CHECK` constraint, active partial unique indexes, `appJoined`, `lastOpenedAt`), `RoleCode` (`OWNER`, `PRINCIPAL`, `TEACHER`, `PARENT`, `STAFF`), `StaffType` (`OFFICE`, `GUARD`), `Tenant.isDemo`, `UserRole` (with `OWNER` partial unique index), `RefreshToken`, and `AuditLog`.
- **What Remains to Be Built (Phases 2–6):**
  - Phase 2: `AuthModule` (JWT + `RefreshToken`, Owner vs School login, multi-school selector), `JwtAuthGuard`, `RolesGuard`, `TenantStatusGuard`, Next.js `middleware.ts`, and `StaffType` permission matrix.
  - Phases 3–6: Domain Prisma models (`SchoolRequest`, `Plan`, `Subscription`, `SubscriptionPayment`, `Class`, `Section`, `Subject`, `TeacherAssignment`, `Student`, `Attendance`, `GateScan`, `DiaryEntry`, `LeaveRequest`, `Notice`, `FeeInvoice`, `FeePayment`, `Exam`, `ExamMark`, `Chat*`, `SentMessage`, `Notification`), REST APIs, WebSocket/SSE gateway, Teacher & Parent mobile UIs, and full `apiClient` integration.

---

## 10. Conflicts & Open Items vs Original Documents

- **Resolved in Phase 1 Corrections:** `RoleCode.STUDENT` removed, `RoleCode.STAFF` (`OFFICE` | `GUARD`) added, `User.email`/`mobile` optional with active partial unique indexes, `Tenant.isDemo` added, `/admin/*` confirmed as canonical Owner routes.
- **Items Requiring Explicit Approval at Their Respective Phases:**
  1. Exact endpoint-level permission list for `STAFF (OFFICE)` vs `PRINCIPAL` (before Phase 2 `RolesGuard` implementation).
  2. Subscription expiry representation (`Tenant.paidUntil` vs `Subscription.expiryDate`) when designing the Phase 3/4 billing models.

---

## 11. Architecture Changes Required Before Phase 2

No destructive or structural rewrite is needed before starting Phase 2. Two targeted, non-breaking extensions will be made **inside Phase 2**:
1. Extend `TenantContextData` in `apps/api/src/common/tenant/tenant-context.service.ts` to carry `userId`, `role`, and `staffType` alongside `tenantId` (optional `tenantId` for `OWNER`).
2. Replace `MockTenantMiddleware` in `apps/api/src/app.module.ts` with `JwtAuthGuard` + `RolesGuard` + `TenantStatusGuard` for authenticated routes (keeping `/api/v1/health` and `/api/v1/health/ready` public).
