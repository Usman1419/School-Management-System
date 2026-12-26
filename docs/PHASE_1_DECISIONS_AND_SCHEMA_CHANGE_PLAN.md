# Phase 1 Architecture Decisions & Schema Change Plan

**Date:** 2026-12-26  
**Status:** Approved & Implemented (Phase 1 Schema Corrections) — **Awaiting User Review Before Phase 2**  
**Sources Reviewed:**
- `DEVELOPER GUIDE v3 FINAL — School SaaS A to Z`
- `Two-System Architecture Specification ("One Backend, Two Doors")` (`docs/ARCHITECTURE_TWO_SYSTEMS_SPEC.md`)
- `docs/ORIGINAL_PROJECT_DOCUMENTATION_ANALYSIS.md`
- `docs/DOCUMENTATION_CONFLICTS_AND_DECISIONS.md`
- `apps/api/prisma/schema.prisma`, `apps/api/src/database/seed.ts`, `docs/PHASE_1_DATABASE_IMPLEMENTATION.md`

---

## 1. Decision-by-Decision Verification & Evidence

### Decision 1: Student remains a domain record, not a login-enabled role
- **Evidence:**
  - *Developer Guide v3 Final (Sec. 1, 2, 3, 4D, 14):* Defines School roles as `principal`, `teacher`, `parent`, `staff(office/guard)`. The `student` table links to `parent_user_id` (not a student `user_id`). Modes A–E contain no Student login tab or Student portal.
  - *Two-System Architecture Spec (Sec. 1, 3):* Defines System 1 as 3 panels (`PRINCIPAL`, `TEACHER`, `PARENT`).
- **Contradiction Check:** Matches both original documents; corrects the Phase 1 `RoleCode.STUDENT` addition.
- **Impact:** Remove `STUDENT` from `RoleCode` (or do not seed/use it as a login role) and represent students in the `Student` domain table (Tier 2) linked to `parentUserId`.

### Decision 2: `STAFF` is added as a login role (`OFFICE` and `GUARD` subtypes)
- **Evidence:**
  - *Developer Guide v3 Final (Sec. 2):* Explicitly lists `staff(office/guard)` among roles.
  - *Developer Guide v3 Final (Sec. 5 & 14):* Gate attendance (`USB`, `camera QR`, `manual`) and office operations (fees collection, student records, attendance) are core school operations.
- **Contradiction Check:** Aligns with Project Guide Sec. 2. Neither original document defines a complete granular permission matrix for `OFFICE` vs `GUARD`, so explicit permission rules must be approved before Phase 2 RBAC guards are coded.
- **Recommended Representation:**
  - Add `STAFF` to `RoleCode` enum.
  - Add `enum StaffType { OFFICE GUARD }` and a nullable `staffType StaffType?` field on `UserRole` (required when `role.code === STAFF`, `NULL` otherwise), avoiding proliferation of top-level `RoleCode` values while enabling strict RBAC differentiation (`GUARD` = Gate Attendance only; `OFFICE` = approved office endpoints).

### Decision 3 & 4: `User.email` optional, `User.mobile` optional, at least one required
- **Evidence:**
  - *Developer Guide v3 Final (Sec. 3, 4D, 4E):* `user(..., email/mobile, ...)`. Parents are auto-created on admission from `parent_mobile` (no email required); Teachers are created with login `mobile` + generated password; Super Admin and Principal invitations use `email`.
- **Contradiction Check:** Matches both documents completely.
- **Database Enforcement:**
  - `email String?` and `mobile String?` on `User`.
  - PostgreSQL `CHECK ("email" IS NOT NULL OR "mobile" IS NOT NULL)` in SQL migration (Prisma does not emit `CHECK` constraints natively, so it is added in the migration SQL).
  - Application-layer DTO validation (`@ValidateIf` / custom validator) to return clean `400` validation errors before hitting the DB constraint.

### Decision 5: Tenant-aware `email` and `mobile` uniqueness (CRITICAL VERIFICATION)
- **Verification Against Original Login Workflow:**
  - *Developer Guide v3 Final (Sec. 4B & 14 Mode A):* Login screen has **only** role tabs (`Management / Teacher / Parent`), `email/mobile`, and `password`. There is **no school code, tenant slug, or school selector** on the login form.
  - *Developer Guide v3 Final (Sec. 3 vs Phase 1):* Project Guide originally put `school_id` directly on `user`, whereas Phase 1 separated `User` (global identity) from `UserRole` (`userId`, `roleId`, `tenantId`) to allow one user identity across multiple institutions.
- **Why Tenant-Scoped Uniqueness on `User` Creates a Login Conflict:**
  - If `User` is tenant-scoped (`UNIQUE(tenantId, mobile)` and `UNIQUE(tenantId, email)`), two different schools can create **two separate `User` rows** with the same mobile `03001234567` and different passwords.
  - When that user goes to Mode A login (`03001234567` + `password`, with **no school selector**), the backend cannot tell which school's `User` row to authenticate against!
- **Two Viable Architectures (Requires Your Approval):**
  - **Option A (Recommended — Global `User` Identity + `UserRole` Tenant Memberships):**
    - Keep `User` as a global identity (Phase 1 design) with **global** partial unique indexes on `email` and `mobile` (`WHERE "deletedAt" IS NULL`).
    - Multi-school support works via multiple `UserRole` rows for the same `User` (e.g., a teacher teaching at 2 schools, or a parent with children in 2 schools).
    - **Login resolution:** Single unambiguous `User` lookup by `email` or `mobile` + password verification. If the user has 1 active `UserRole`, issue session directly for that `tenantId`. If the user has >1 active `UserRole` across multiple tenants, return a post-authentication `select_tenant` step listing only their active schools.
    - **Global `OWNER`:** Represented by `UserRole` with `role = OWNER` and `tenantId = NULL`.
    - **Security caveat for Option A:** When School B creates a parent/teacher with a mobile number that already belongs to a `User` in School A, School B must **never** be able to view/overwrite School A's password or profile; School B only attaches a new `UserRole` for School B (and notifies/invites the existing user, or requires confirmation).
  - **Option B (Tenant-Scoped `User` + School Selector on Login):**
    - Move `tenantId` onto `User` (nullable only for `OWNER`), with `UNIQUE(tenantId, email)` and `UNIQUE(tenantId, mobile)` + partial unique indexes `WHERE "tenantId" IS NULL` for `OWNER`.
    - **Consequence:** Mode A login **must** be changed to require a school code/slug/subdomain (e.g., `dps.lms.com` or a "School Code" input field) before password verification—which contradicts Mode A in Project Guide Sec. 14.

### Decision 6: Platform Owner routes remain `/admin/*` and `/api/v1/admin/*`
- **Evidence:** *Two-System Architecture Spec (Sec. 2, 3, 6, 7)* explicitly specifies `/admin/*` and `/api/v1/admin/*`, matching the existing `apps/web/src/app/admin/*` implementation. `/platform-admin` in Project Guide Sec. 2/13 is an earlier alias.
- **Contradiction Check:** No functional contradiction.

### Decision 7: Existing Principal routes remain unchanged for now (no consolidation)
- **Evidence:** Both `/` and `/school-admin/*` routes currently pass all builds and E2E tests (`54/54` Next.js routes). Preserving them avoids unnecessary churn during backend/auth integration.

### Decision 8: `Class` and `Section` remain separate domain entities
- **Evidence:** Existing Principal UI (`/classes`, `/students`, `/attendance`, `/diary`) and unit/E2E tests rely on `Class` + `Section`. Keeping `sectionId` nullable on `Student` / `DiaryEntry` / `TeacherAssignment` allows schools without sections to operate seamlessly while preserving full section support.

---

## 2. Final Proposed Database Changes (For Phase 1 Schema Alignment)

Assuming **Option A** (or Option B if selected) for Decision 5, the planned `apps/api/prisma/schema.prisma` + SQL migration updates are:

1. **`RoleCode` Enum:**
   - Remove `STUDENT` (since no live DB has been migrated yet).
   - Add `STAFF`.
   - Final enum: `OWNER`, `PRINCIPAL`, `TEACHER`, `PARENT`, `STAFF`.
2. **New `StaffType` Enum:**
   - `OFFICE`, `GUARD`.
3. **`User` Model Updates:**
   - `email String?` (nullable).
   - `mobile String?` (nullable, canonical normalized format).
   - `appJoined Boolean @default(false)` (tracks first Parent/App login per Project Guide Sec. 3 & 4D).
   - `lastOpenedAt DateTime?` (tracks last app activity per Project Guide Sec. 3 & 5).
   - SQL `CHECK ("email" IS NOT NULL OR "mobile" IS NOT NULL)`.
   - Partial unique indexes (for soft-delete safety):
     - `CREATE UNIQUE INDEX "User_email_active_key" ON "User" ("email") WHERE "email" IS NOT NULL AND "deletedAt" IS NULL;`
     - `CREATE UNIQUE INDEX "User_mobile_active_key" ON "User" ("mobile") WHERE "mobile" IS NOT NULL AND "deletedAt" IS NULL;`
4. **`UserRole` Model Updates:**
   - Add `staffType StaffType?` (enforced in SQL: `CHECK (("staffType" IS NULL) OR ...)` / application validation when `role = STAFF`).
   - Add PostgreSQL partial unique index for `OWNER` null-tenant safety:
     - `CREATE UNIQUE INDEX "UserRole_owner_unique_idx" ON "UserRole" ("userId", "roleId") WHERE "tenantId" IS NULL;`
     (Prevents duplicate `OWNER` assignments that PostgreSQL's default `NULLS DISTINCT` allows on `@@unique([userId, roleId, tenantId])`.)
5. **`Tenant` Model Updates (Optional in Phase 1.5 or Phase 2):**
   - `isDemo Boolean @default(false)` (per Project Guide Sec. 2 & 4C).
   - `paidUntil DateTime?` (per Project Guide Sec. 3 & 8).

---

## 3. Migration Strategy & Backward Compatibility Risks

- **Current DB State:** No live PostgreSQL server has applied `20261226143000_init_multi_tenant_foundation/migration.sql` yet (confirmed by `Test-NetConnection -Port 5432 -> False` and no Docker on host).
- **Recommended Strategy:**
  - Create a **new** incremental migration (`20261226XXXXXX_align_roles_and_login_identifiers`) rather than rewriting git history, OR—since no live DB has deployed the initial migration—keep the initial migration clean if preferred. An incremental migration is safer if any developer already ran `migrate deploy` elsewhere.
- **Seed Data Migration (`apps/api/src/database/seed.ts`):**
  - Remove the `RoleCode.STUDENT` seed user (`student@demopublicschool.local`).
  - Add `STAFF` dev seed users (`office@demopublicschool.local`, `guard@demopublicschool.local`) with `StaffType.OFFICE` and `StaffType.GUARD`.
  - Add `mobile` values to dev seed users so both email and mobile login flows can be tested.
- **Backward Compatibility Risks:**
  - `apps/api/src/database/database.integration.spec.ts` and `prisma.service.spec.ts` do not hardcode `STUDENT`, so unit tests remain compatible; `seed.ts` tests (when added) must reflect the updated roles.
  - `apps/web` currently uses `localStorage` only and is unaffected.

---

## 4. Authentication Implications

1. **Login Endpoint (`POST /api/v1/auth/login`):**
   - Accepts `{ identifier, password }` (`identifier` = normalized email or mobile) + optional `roleHint` (UI tab only; server always uses DB `UserRole`).
   - Rejects `OWNER` login on the School login endpoint (Owner uses a separate unlinked Owner login endpoint/route per Two-System Architecture Spec Sec. 2).
2. **Multi-School Tenant Resolution:**
   - Under **Option A**, if a `User` has 1 active `UserRole`, JWT/session is scoped to that `tenantId` immediately. If >1 active `UserRole` across different tenants, login returns a short-lived pre-auth/tenant-selection token and `availableTenants[]` so the user selects which school to enter—no `tenantId` is ever trusted unless verified against the user's `UserRole` rows.
3. **Suspension Lockout (`TenantStatusGuard`):**
   - Checks `Tenant.status === 'ACTIVE'` on every School request (`PRINCIPAL`, `TEACHER`, `PARENT`, `STAFF`), blocking suspended schools with `403`.

---

## 5. Verification & Test Plan (Post-Approval Implementation)

1. **Schema & Migration Checks:**
   - `prisma validate` and `prisma migrate deploy` on a live PostgreSQL instance.
   - Integration tests verifying:
     - `User` rejects creation when both `email` and `mobile` are `NULL` (`CHECK` constraint).
     - `User` allows `mobile`-only Parent/Teacher creation (`email = NULL`).
     - `UserRole` rejects duplicate `(userId, roleId)` when `tenantId IS NULL` (`OWNER` partial unique index).
     - `seedDatabase()` idempotency with `OWNER`, `PRINCIPAL`, `TEACHER`, `PARENT`, `STAFF (OFFICE)`, and `STAFF (GUARD)`.
2. **Regression Checks:**
   - `npm run test`, `npm run test:e2e`, `npm run typecheck:web`, `npm run lint:web`, `npm run build:web`, `npm run build:api`, backend `tsc --noEmit`.

---

## 6. Implementation & STAFF Boundary Summary (Completed)

- **Incremental Migration:** `apps/api/prisma/migrations/20261226151000_phase1_schema_corrections/migration.sql` (non-destructive, preserves `20261226143000_init_multi_tenant_foundation`).
- **Rollback Strategy (if needed before Phase 2):**
  1. Restore from pre-migration PostgreSQL snapshot (`pg_restore`), or
  2. Run compensating SQL to drop `UserRole_owner_unique_idx`, `UserRole_staff_type_tenant_check`, `User_email_active_key`, `User_mobile_active_key`, `User_email_or_mobile_check`, `staffType`, `StaffType`, `Tenant.isDemo`, `User.mobile`/`appJoined`/`lastOpenedAt`, and restore `RoleCode` + `User_email_key`.
- **`STAFF` Subtype Boundaries (Extracted from Developer Guide v3 Final Sec. 2, 5, 14):**
  - `STAFF (GUARD)`: Restricted exclusively to Gate Attendance (`gate_scan` arrival/departure via USB/camera/manual, recent gate scans, minimal student lookup for gate). Zero access to fees, admissions, staff management, school setup, subscription, or principal chat audit.
  - `STAFF (OFFICE)`: Front-office operational tasks (e.g., fee collection, student records/admissions, notices, attendance register) to be explicitly scoped per endpoint in Phase 2/3, **never** including Principal-only controls (staff CRUD/password regeneration, school setup/privacy settings, subscription/payment proof submission, or teacher-parent chat read-only audit) unless explicitly approved.
- **Unresolved / Pending Live DB Execution:** Live `prisma migrate deploy`, `prisma:seed`, and `database.integration.spec.ts` (`TEST_DATABASE_URL`) remain unexecuted until a PostgreSQL instance is provisioned.
