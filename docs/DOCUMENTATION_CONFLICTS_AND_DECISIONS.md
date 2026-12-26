# Documentation Conflicts & Pre-Phase 2 Decisions

**Date:** 2026-12-26  
**Sources Compared:**
1. **Project Guide:** `DEVELOPER GUIDE v3 FINAL — School SaaS A to Z`
2. **Architecture Specification:** `Two-System Architecture Specification ("One Backend, Two Doors")` (`docs/ARCHITECTURE_TWO_SYSTEMS_SPEC.md`)
3. **Original Documentation Analysis:** `docs/ORIGINAL_PROJECT_DOCUMENTATION_ANALYSIS.md`
4. **Phase 1 Implementation:** `apps/api/prisma/schema.prisma`, `apps/api/src/database/seed.ts`, `docs/PHASE_1_DATABASE_IMPLEMENTATION.md`

**Mode:** Read-Only Analysis & Clarification (zero code, schema, migrations, routes, or UI modified).

---

## 1. Conflict Analysis

### Conflict 1: Role System (`OWNER`, `PRINCIPAL`, `TEACHER`, `PARENT`, `STAFF`, `STUDENT`)

- **Project Guide Requirement:**
  - *Sec. 1:* "School side: Principal/Teacher/Parent. Platform side: Super Admin (owner)."
  - *Sec. 2:* "Roles: `super_admin` (platform), `principal`, `teacher`, `parent`, `staff(office/guard)`."
  - *Sec. 3 (`student` table):* `student(id,school_id,code,name,class_id,roll,dob,gender,parent_name,parent_mobile,parent_user_id,...)` — `student` links to `parent_user_id`, not a student `user_id`.
  - *Sec. 4D:* Parent user is auto-created at admission via `parent_mobile`.
  - *Sec. 14 (Modes A–E):* Mode A login tabs are `Management / Teacher / Parent`; Mode B = Principal/Management; Mode C = Teacher; Mode D = Parent; Mode E = Platform Admin / Super Admin.
  - **Student status:** Under the Project Guide, **Student is a student record only (`student` table), NOT a login-enabled role or separate portal user.**
- **Architecture Specification Requirement:**
  - *Sec. 1 & 3:* Defines System 1 as **3 user panels**: `PRINCIPAL`, `TEACHER`, `PARENT`, and System 2 as `OWNER` (Super Admin). Does not include `STUDENT` or `STAFF` in the Role & Panel Matrix.
- **Current Implementation (`apps/api/prisma/schema.prisma` & `seed.ts`):**
  - `RoleCode` enum defines `OWNER`, `PRINCIPAL`, `TEACHER`, `STUDENT`, `PARENT`.
  - `seed.ts` seeds a `User` (`student@demopublicschool.local`) with `RoleCode.STUDENT`, and omits `STAFF`.
- **Classification:** **Genuine Conflict** (Phase 1 included `STUDENT` without a Student portal in the original docs, and omitted `STAFF (office/guard)` from Project Guide Sec. 2).
- **Recommended Resolution:**
  1. Treat `Student` as an academic/enrollment domain record (`Student` model linked to `parentUserId`), **not** a login portal.
  2. Add `STAFF` to `RoleCode` for office/guard staff (with explicit permissions defined before Phase 2/3).
  3. Since the initial migration has not yet been deployed to a live database, either remove `STUDENT` from `RoleCode` or mark it reserved/unused for future expansion.
- **User Approval Required:** **Yes (Decision 1).**

---

### Conflict 2: Login Identifier (`email` vs `mobile`, Optional Email, Uniqueness)

- **Project Guide Requirement:**
  - *Sec. 3 (`user` table):* `user(..., email/mobile, password_hash, app_joined, last_opened, active)`.
  - *Sec. 4D (Parent onboarding):* Admission auto-creates/links a Parent user from `parent_mobile`; siblings share the same parent user; first login sets `app_joined = true`.
  - *Sec. 4E (Teacher onboarding):* Principal creates staff with login `mobile` + generated password.
  - *Sec. 5 (Parents App & Setup):* Tracks `app_joined` and `last_opened`; phone numbers hidden by default in Teacher/Parent views.
- **Architecture Specification Requirement:**
  - *Sec. 6:* References JWT/cookie auth, password hashing, and 24h email invitation acceptance (for Institution Admins created via `/admin/institutions/new`).
- **Current Implementation (`apps/api/prisma/schema.prisma`):**
  - `User.email` is `String @unique` (mandatory `NOT NULL`).
  - `User.phone` is `String?` (optional, non-unique).
  - `appJoined` and `lastOpenedAt` do not exist on `User`.
- **Classification:** **Genuine Conflict / Blocking Gap.** Mandatory `email` prevents mobile-only Parent auto-onboarding (Sec. 4D) and mobile-based Teacher creation (Sec. 4E).
- **Recommended Non-Destructive Database Design:**
  - Alter `User.email` to nullable `String? @unique` (PostgreSQL allows multiple `NULL`s while enforcing uniqueness for non-null emails).
  - Add `User.mobile` as `String? @unique` (normalized canonical format) and a SQL `CHECK ("email" IS NOT NULL OR "mobile" IS NOT NULL)` constraint so every account has at least one login identifier.
  - Add `appJoined Boolean @default(false)` and `lastOpenedAt DateTime?` to `User`.
  - Confirm whether `mobile` is globally unique across all schools (simplest for unified login screen) or unique per `tenantId` (which would require school code/selector at login).
- **User Approval Required:** **Yes (Decision 2).**

---

### Conflict 3: Admin Route Prefix (`/platform-admin` vs `/admin`)

- **Project Guide Requirement:**
  - *Sec. 2 & 13:* Mentions `/platform-admin` for Super Admin routes.
- **Architecture Specification Requirement:**
  - *Sec. 2, 3, 6, 7:* Explicitly standardizes on `/admin/*` (frontend) and `/api/v1/admin/*` (backend) as the Owner System, noting existing `/admin/*` pages are preserved as Mode E.
- **Current Implementation:**
  - `apps/web/src/app/admin/*` already implements 12+ Super Admin routes.
- **Classification:** **Naming Convention Evolution (Not a Functional Conflict).** Both documents describe the exact same hidden Owner-only system; the Architecture Spec updated the path to match the existing `apps/web/src/app/admin/*` implementation.
- **Recommended Resolution:** Keep `/admin/*` and `/api/v1/admin/*` as the canonical Owner routes (no route renames), and treat `/platform-admin` in the Project Guide as an earlier alias.
- **User Approval Required:** **Yes (Decision 3).**

---

### Conflict 4: Institution Types, Class Sections & Dual Principal Route Trees

- **Sub-issue A — Institution Types & Demo/Billing Fields:**
  - Existing `/admin/institutions` and Phase 1 `Tenant` support `InstitutionType` (`SCHOOL | COLLEGE`), whereas Project Guide refers generically to `school` and adds `is_demo` and `paid_until` directly on `school`.
- **Sub-issue B — Sections (`ClassSection`) vs Flat `class`:**
  - Project Guide Sec. 3 lists `class(id, school_id, name, class_teacher_id, monthly_fee, sort)` without a separate `section` table, whereas the existing Principal UI (`/classes`, `/students`, `/attendance`, `/diary`) extensively uses `Class` + `Section` (e.g. Class 5 — Section A/B/C).
- **Sub-issue C — Dual Principal Routes (`/` vs `/school-admin/*`):**
  - Existing `apps/web` exposes identical Principal views at both root paths (`/classes`, `/students`, etc.) and `/school-admin/*` (`PRODUCTION_READINESS_AUDIT.md` `PR-013`).
- **Classification:** **Implementation Divergence / Clarification Needed.**
- **Recommended Resolution:** Keep `Class` + `Section` (with `sectionId` optional/nullable where needed so flat classes still work seamlessly), add `isDemo` and `paidUntil` to `Tenant`, and confirm canonical Principal URL structure.
- **User Approval Required:** **Yes (Decision 4).**

---

## 2. Missing Domain Models (Dependency-Based Inventory)

Ordered strictly by dependency for future phases (not implemented yet):

1. **Tier 0 — Phase 1 Extensions & Platform Billing:**
   - Extensions to `Tenant` (`isDemo`, `paidUntil`, `logoUrl`), `TenantSettings` (`absenceCheckTime`, `parentTogglesJson`, `whatsappInstance`, `whatsappToken`, `hidePhoneNumbers`), `User` (`mobile`, `appJoined`, `lastOpenedAt`).
   - `SchoolRequest` (public onboarding request → `PENDING | APPROVED | REJECTED`).
   - `Plan` (monthly/yearly pricing, limits, features, eligibility).
   - `Subscription` (tenant subscription snapshot, billing cycle, `startDate`, `expiryDate`, `status`).
   - `SubscriptionPayment` (Principal-uploaded screenshot, amount, plan months, method, note, `PENDING | APPROVED | REJECTED`, rejection reason).
2. **Tier 1 — Academic Structure:**
   - `Class` (`tenantId`, `name`, `code`, `monthlyFee`, `sortOrder`, `classTeacherId`, `status`).
   - `Section` (`tenantId`, `classId`, `name`, `classTeacherId`).
   - `Subject` (`tenantId`, `name`, `code`, `status`).
   - `TeacherAssignment` (`tenantId`, `teacherUserId`, `classId`, `sectionId?`, `subjectId`).
3. **Tier 2 — Students:**
   - `Student` (`tenantId`, `admissionCode`, `name`, `classId`, `sectionId?`, `rollNo`, `dob`, `gender`, `parentName`, `parentMobile`, `parentUserId`, `monthlyFee`, `discount`, `photoUrl`, `qrCode`, `status`, `deletedAt`).
4. **Tier 3 — Daily Operations:**
   - `Attendance` (`tenantId`, `studentId`, `date`, `status: PRESENT | ABSENT | LATE | LEAVE`, `markedByUserId`, `source: REGISTER | GATE | LEAVE`, `goneHomeAt`; `unique(studentId, date)`).
   - `GateScan` (`tenantId`, `studentId`, `event: ARRIVED | LEFT`, `scannedAt`, `method: USB | CAMERA | MANUAL`, `recordedByUserId`, `collectedBy`, `remarks`).
   - `DiaryEntry` (`tenantId`, `classId`, `sectionId?`, `subjectId`, `date`, `text`, `authorUserId`).
   - `LeaveRequest` (`tenantId`, `studentId`, `fromDate`, `toDate`, `reason`, `status: PENDING | APPROVED | REJECTED`, `decidedByUserId`, `decidedAt`).
   - `Notice` (`tenantId`, `title`, `message`, `audience: SCHOOL | CLASS`, `classId?`, `authorUserId`).
5. **Tier 4 — Fees & Exams:**
   - `FeeInvoice` (`tenantId`, `studentId`, `month`, `amount`, `dueDate`, `status`; `unique(studentId, month)`).
   - `FeePayment` (`tenantId`, `invoiceId`, `amount`, `paidAt`, `method`, `receiptNo` unique, `collectedByUserId`).
   - `Exam` (`tenantId`, `name`, `term`, `totalMarks`, `status: DRAFT | PUBLISHED`).
   - `ExamMark` (`tenantId`, `examId`, `studentId`, `subjectId`, `obtainedMarks`, `totalMarks`, `grade`).
6. **Tier 5 — Communication & Notifications:**
   - `ChatConversation` (`tenantId`, `type`, `studentId?`, `lastMessageAt`) + `ChatParticipant`.
   - `ChatMessage` (`conversationId`, `senderUserId`, `body`, `attachmentUrl`, `attachmentType: PHOTO | VOICE`, `readAt`).
   - `SentMessage` (`tenantId`, `studentId?`, `mobile?`, `channel: APP | WHATSAPP`, `type`, `text`, `status`, `sentAt`).
   - `Notification` (`tenantId?`, `userId`, `title`, `body`, `isRead`, `createdAt`).

---

## 3. Phase 1 Compatibility Assessment

- **Overall Compatibility:** High. `Tenant`, `TenantSettings`, `User`, `Role`, `UserRole`, `RefreshToken`, and `AuditLog` form the right core identity/tenancy foundation.
- **Non-Destructive Adjustments Needed Before Phase 2 Live Migration:**
  1. `User.email` → nullable (`String? @unique`) + `User.mobile` (`String? @unique`) + SQL `CHECK ("email" IS NOT NULL OR "mobile" IS NOT NULL)` + `appJoined` + `lastOpenedAt`.
  2. `RoleCode` enum alignment (`STAFF` added; `STUDENT` decision finalized).
  3. **`UserRole` Null-Tenant Uniqueness Risk:** In PostgreSQL, `@@unique([userId, roleId, tenantId])` treats `NULL`s as distinct by default, meaning a user could accidentally receive duplicate `OWNER` (`tenantId = NULL`) rows unless a partial unique index (`WHERE "tenantId" IS NULL`) or `NULLS NOT DISTINCT` (PostgreSQL 15+) is added in SQL.
  4. `Tenant` needs `isDemo` and `paidUntil` fields (plus `Subscription` / `Plan` models in the billing phase).

---

## 4. Decisions Requiring Your Approval Before Phase 2

Please confirm your decision on each item below before any schema edits or Phase 2 coding begins:

1. **Roles (`RoleCode`):**
   - Should `STUDENT` be **removed** from login `RoleCode` (treating Student strictly as a `Student` domain record accessed by `PARENT`, per Project Guide), or kept as a reserved/future login role?
   - Should `STAFF` (`office`/`guard`) be **added** to `RoleCode` now, and if so, what should `STAFF` be allowed to access (e.g., Gate Attendance + Office Tasks)?
2. **Login Identifier & Mobile Uniqueness:**
   - Approve making `User.email` optional (`String?`), adding `User.mobile` (`String?`), and requiring at least one of `email` or `mobile`?
   - Should `mobile` be **globally unique** across the platform (so users log in with mobile + password without needing a school code first)?
3. **Owner Route Prefix:**
   - Confirm keeping `/admin/*` and `/api/v1/admin/*` (per Architecture Spec & existing frontend) instead of renaming to `/platform-admin`.
4. **Sections & Principal Route Tree:**
   - Confirm keeping `Class` + `Section` (with `sectionId` optional where needed) to preserve the existing Principal UI.
   - Confirm whether to keep both `/` and `/school-admin/*` Principal routes or consolidate to one canonical prefix in a later UI cleanup phase.
