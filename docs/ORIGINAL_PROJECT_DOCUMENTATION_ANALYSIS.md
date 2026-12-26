# Original Project Documentation Analysis & Repository Comparison

**Date:** 2026-12-26  
**Authoritative Sources Reviewed:**
1. **Project Guide:** `DEVELOPER GUIDE v3 FINAL — School SaaS A to Z (Senior to Junior Team)`
2. **Architecture Document:** `Two-System Architecture Specification ("One Backend, Two Doors")` (also stored at `docs/ARCHITECTURE_TWO_SYSTEMS_SPEC.md`)

**Mode:** Read-Only Analysis (zero source code, schemas, configuration, or UI files modified).

---

## 1. Summary of the Project Guide (`DEVELOPER GUIDE v3 FINAL`)

The Project Guide defines a complete end-to-end **multi-tenant School Management SaaS** ("bohat si schools, ek software, har school ka data alag") with one shared backend/database and two distinct sides:
- **School Side:** Used by **Principal**, **Teacher**, **Parent**, and **Staff (office/guard)**, strictly scoped to their `school_id`. Every major school event generates a parent notification and a `sent_message` log (with optional per-school WhatsApp mirroring), and updates across panels in realtime without page refresh.
- **Platform Admin Side:** Used exclusively by the software owner (**Super Admin**) to review new school requests, manage schools, approve/reject subscription payment screenshots (extending `paid_until`), suspend/reactivate schools, and view platform-level metrics and audit logs.
- **5 UI Modes (A–E):** Public/Login (Mode A), Principal/Management desktop sidebar (Mode B), Teacher mobile bottom-nav (Mode C), Parent mobile bottom-nav with child switcher (Mode D), and hidden Platform Admin / Super Admin (Mode E).
- **Definition of Done:** A feature is only "done" when screen + API + permission + cross-panel effect + notification/sent-log + automated/edge-case tests all work together.

---

## 2. Summary of the Architecture Document (`Two-System Architecture Specification`)

The Architecture Specification formalizes the **"One Backend, Two Doors"** model:
- **System 1 — School System (Client Product):** Principal (`PRINCIPAL`), Teacher (`TEACHER`), and Parent (`PARENT`) panels, strictly isolated by server-derived `tenantId`. The Principal has read-only access to their own school's subscription status/limits and can **only upload a payment screenshot + transaction note**.
- **System 2 — Owner / Super Admin System (Remote Control):** Platform Owner (`OWNER`) panel (`/admin/*`, `/api/v1/admin/*`). Completely invisible and unlinked from all School login pages, sidebars, headers, footers, and error pages. Direct URL guessing by any non-Owner or unauthenticated user must be blocked on the server (`401` / `403`).
- **Tenant Suspension Kill Switch:** Suspending an institution immediately blocks all 3 school roles (`PRINCIPAL`, `TEACHER`, `PARENT`) at the backend guard level (`TenantStatusGuard`) while preserving all school data and never re-enabling individually disabled user accounts upon reactivation.
- **Subscription Bridge:** Principal uploads payment proof → Owner inspects screenshot and approves (extends `expiryDate` / `status = Active`, optionally reactivating suspended school) or rejects (mandatory reason visible to Principal).

---

## 3. Complete Module Inventory (Authoritative Requirements)

| Mode / Area | Modules & Views Required |
|---|---|
| **Mode A: Public / Login** | Role-hinted login tabs (`Management`, `Teacher`, `Parent`), Demo quick-login buttons (`Principal`, `Teacher`, `Parent`), New School Request form, Back to Login. Hidden separate Owner login route. |
| **Mode B: Principal / Management** | **Dashboard** (live KPIs, "Waiting for you" queue, 10-day chart, fees card, class table, latest sent); **Chat** (own threads, read-only teacher-parent threads with audit, whole-school/class broadcast, new chat search); **Gate Attendance** (USB wedge, camera QR, manual ID, arrival/departure, duplicate scan guard, `late_after` late flag); **Attendance Register** (Today bulk upsert, Monthly %, `absence_check` rule); **Diary** (compose, list, delete across panels); **Leave Requests** (pending queue, approve → auto-upsert date-range `attendance` as `leave`, reject → notify); **Notices** (audience school/class, delete); **Students** (admission, Excel import with row error report, edit, soft-delete, single/bulk QR ID print, fee history); **Parents App** (joined %, remind single/all, `last_opened`); **Teachers / Staff** (CRUD, role, multi-assign class/subject, regenerate password); **Fees** (This month, idempotent invoice creation, defaulters by due date, partial/full collect with unique receipt no., reminders log, report export); **Exams** (draft vs published marks, publish gate, grade bands, class position/rank, print result cards); **Classes & Subjects** (CRUD, delete blocked if students exist, fee change does not mutate past invoices); **Sent Messages** (audit table + channel status); **School Setup** (profile, timings driving jobs, parent toggles, privacy default numbers hidden, WhatsApp test); **Subscription** (read-only plan/status/paid-until, upload payment screenshot, history). |
| **Mode C: Teacher (Mobile Bottom Nav)** | **Today** (timetable, attendance summary, quick actions, latest from parents); **Attendance** (Today, Monthly — shared component scoped to assigned classes); **Chat** (assigned parents + office, whole-class broadcast, new chat); **Diary** (compose, list, delete scoped to assigned classes/subjects); **More** (Exam marks for assigned subjects, Students & Parents with numbers hidden, School notices, Send class notice, Log out). |
| **Mode D: Parent (Mobile Bottom Nav + Child Switcher)** | **Home** (child status, school/class notice, quick actions, latest updates, monthly attendance); **Chat** (teacher/office threads, new chat); **Diary** (read-only grouped by date/subject); **Fees** (due, payment instructions, history, receipt, screenshot chat); **More** (My children switcher, Published Results + result card, School notices, Ask for leave + status, Contact school, Log out). |
| **Mode E: Platform Admin (Hidden Owner Only)** | **Owner Login** (unlinked from School UI); **Dashboard** (MRR, total/active/expired/pending schools, revenue); **School Requests** (approve → creates tenant + principal; reject → no tenant); **Schools** (list, status, `paid_until`, suspend/reactivate); **Subscription Payments** (approve screenshot → extends `paid_until`; reject → mandatory reason); **Plans / Pricing**; **Audit Log**. |
| **Cross-Cutting Platform Capabilities** | Notification Matrix (in-app + feed + `sent_message` + optional WhatsApp mirror); Realtime updates & unread badges; Demo tenant (`is_demo=true`, isolated, resettable); File handling (Excel import, chat photo/voice, payment screenshot, ID/result/receipt printing). |

---

## 4. User Roles & Responsibilities

| Role | System | Responsibilities & Restrictions |
|---|---|---|
| **Super Admin / `OWNER`** | Platform (System 2) | Manages platform requests, schools, plans, subscription payment approvals/rejections, suspensions/reactivations, platform metrics, and audit logs. Does **not** routinely browse individual school operational data. |
| **Principal (`PRINCIPAL`)** | School (System 1) | Full operational control within own `school_id`: classes, subjects, staff, students, admissions, Excel import, attendance, gate, diary, leaves, notices, fees, exams, setup, chat broadcast, read-only view of teacher-parent chat (audited). Subscription: view own + upload payment screenshot only. |
| **Teacher (`TEACHER`)** | School (System 1) | Strictly scoped to `teacher_assignment` (`class_id`, `subject_id`): mark attendance, post diary, enter exam marks, chat with assigned parents/office, send class notice. **Blocked** from fees, admissions, staff, setup, subscription, and leave approvals. |
| **Parent (`PARENT`)** | School (System 1) | Strictly scoped to own linked children (`parent_user_id`): view child status/attendance/diary/published results/notices/fees/receipts, apply for leave, chat with teacher/office, send fee screenshot. Read-only on academic/fee records; zero cross-child/cross-school access. |
| **Staff (`office` / `guard`)** | School (System 1) | Specified in Project Guide Section 2 (`staff(office/guard)`): operational staff such as gate guard (gate scans) or office staff. *(Note: Exact granular permission matrix for `staff` vs `principal` is not detailed beyond `office`/`guard` mention in the Project Guide.)* |

---

## 5. Complete Business Workflows

1. **New School Onboarding (Flow A):** Public user submits New School Request (`pending`) → Super Admin reviews in Platform Admin → Approve creates `school` tenant + `principal` user → Principal logs in and configures School Setup, Classes, Subjects, Staff, and Students. Reject creates no tenant.
2. **Authentication & Suspension (Flow B):** Login UI has role tabs as a hint, but the **database role** determines which panel opens. Suspended schools show a subscription-expired/suspended message on login and block all school roles (`PRINCIPAL`, `TEACHER`, `PARENT`), while preserving all data.
3. **Demo Tenant (Flow C):** `is_demo=true` tenant with seeded fake data, ready quick-login buttons for Principal/Teacher/Parent, resettable, and strictly isolated from real schools.
4. **Parent & Sibling Auto-Onboarding (Flow D):** Student admission automatically creates/links a Parent user by `parent_mobile` so siblings share one parent login and child switcher; "Remind" sends login credentials; first login sets `app_joined = true`.
5. **Teacher Onboarding (Flow E):** Principal creates staff/teacher with login mobile + generated password (visible to Principal, with password regeneration) and assigns classes/subjects via `teacher_assignment`.
6. **Gate & Daily Attendance + Leave:**
   - Gate scans (USB wedge, camera QR with only student code, manual ID) record `arrived`/`left`, guard against duplicate scans, flag late arrivals after `late_after`, notify parent, and log `sent_message`.
   - Daily Register upserts `attendance` (`unique(student_id, date)`); `absence_check` timing drives absent/late notification rules.
   - Leave approval automatically upserts `attendance` rows as `leave` across the `[from, to]` date range; rejection only notifies parent.
7. **Fees & Exams:**
   - Monthly `fee_invoice` generation is idempotent (`unique(student_id, month)`); changing class fees does not alter existing invoices; partial/full `fee_payment` generates unique `receipt_no`.
   - Exam marks stay hidden from parents while `status = draft`; publishing (`published`) unlocks parent result cards with grade bands and class rank/position.
8. **Subscription & Payment Screenshot Bridge:** Principal uploads payment screenshot → Owner approves (extends `paid_until` / reactivates) or rejects (records reason) → Principal sees updated status.

---

## 6. Technical Architecture, Database, Multi-Tenancy & Security Requirements

- **Architecture:** Shared backend, shared PostgreSQL database, shared codebase; two isolated doors/systems (`School` vs `Platform Admin`).
- **Middleware Pipeline (every API request):** `auth` → `RBAC role check` → `school_id / tenantId scope` (derived from verified auth, never client input) → `subscription active / tenant status check` → `handler`.
- **Core Schema Tables (Project Guide Section 3):** `school`, `user`, `class`, `subject`, `teacher_assignment`, `student`, `attendance`, `gate_scan`, `diary`, `leave`, `notice`, `fee_invoice`, `fee_payment`, `exam`, `mark`, `chat_conversation`, `chat_message`, `sent_message`, `subscription_payment`, `school_request`.
- **Derived Metrics Rule:** Attendance %, in-school count, billed/collected/due totals, grades, class positions, diary sent counts, parents joined %, and unread counts must be **calculated**, not stored as redundant columns.
- **Security Rules:** Password hashing, session expiry, server-enforced RBAC (`403` on `/platform-admin` or `/admin/*` for school roles, server-enforced read-only teacher-parent chat for Principal with audit log), upload type/size validation, QR payload containing **only student code**, phone privacy default (hidden in Teacher/Parent views), login rate limiting, backups, and zero secrets/passwords/tokens in logs.

---

## 7. Comparison with Existing Repository & Phase 1 Implementation

| Area | Authoritative Docs Requirement | Current Repository (`apps/web` + `apps/api`) & Phase 1 | Status |
|---|---|---|---|
| **Two-System Separation** | School UI completely free of Admin links; `/admin/*` blocked server-side for non-Owners | `apps/web` has both `/admin/*` and `/school-admin/*` (plus `/`) without auth, guards, or `middleware.ts`. | **Missing** (Auth & Guards deferred to Phase 2+) |
| **Database & ORM** | PostgreSQL + ORM with multi-tenant schema | **Phase 1 implemented** `prisma/schema.prisma`, initial migration, `PrismaService`, `DatabaseModule`, dev `seed.ts`, and `/api/v1/health/ready`. Live PostgreSQL not yet provisioned locally. | **Foundation Complete (7/20+ tables)** |
| **Core Auth & Tenancy Models** | `school`, `user` (nullable `school_id`, `email/mobile`, `app_joined`, `last_opened`), `role`, `RefreshToken`, `AuditLog`, `settings` | Phase 1 has `Tenant`, `TenantSettings`, `User`, `Role`, `UserRole`, `RefreshToken`, `AuditLog`. Missing `app_joined`, `last_opened`, `is_demo`, `paid_until`, `late_after`, `absence_check`, and `mobile` login support on `User`. | **Partial / Divergence** |
| **Domain Tables** | `class`, `subject`, `teacher_assignment`, `student`, `attendance`, `gate_scan`, `diary`, `leave`, `notice`, `fee_invoice`, `fee_payment`, `exam`, `mark`, `chat_*`, `sent_message`, `subscription_payment`, `school_request` | Not yet in `schema.prisma`; backend `classes` and `dashboard` modules are empty scaffolds. | **Not Implemented** |
| **Principal Panel UI (Mode B)** | Full interactive Principal workspace | Interactive UI exists in `apps/web` (`/` and `/school-admin/*`) backed by `localStorage` (`dps_school_admin_store_v1`). Missing Excel import, QR camera/USB scan, print cards/receipts, WhatsApp test, and payment screenshot upload wired to Owner approval. | **UI Prototype (localStorage)** |
| **Teacher Panel (Mode C) & Parent Panel (Mode D)** | Dedicated mobile-friendly scoped portals | **0 routes/pages exist** in `apps/web`. | **Not Implemented** |
| **Platform Admin UI (Mode E)** | Hidden Owner panel with requests, schools, payment screenshot review, plans, audit log | `/admin/*` UI exists (`localStorage` `lms_super_admin_store_v1`), including `/admin/institutions`, `/admin/plans`, `/admin/payments`, `/admin/subscriptions`. Missing live backend & School Request approval flow. | **UI Prototype (localStorage)** |
| **Realtime, WhatsApp & Notifications** | Realtime unread badges, `sent_message` log, WhatsApp optional mirror | Not implemented (no WebSockets/SSE, no WhatsApp integration, no notification dispatch engine). | **Not Implemented** |

---

## 8. Missing, Incomplete, Conflicting, or Incorrectly Implemented Requirements

The following **conflicts and gaps** between the Project Guide, Architecture Specification, and current Phase 1 / codebase require explicit clarification or alignment before Phase 2+:

1. **Conflict — `RoleCode` Enum (`STAFF` vs `STUDENT`):**
   - *Project Guide (Sec. 2):* Defines roles `super_admin`, `principal`, `teacher`, `parent`, and **`staff(office/guard)`** (with no Student login portal in Modes A–E).
   - *Architecture Spec (Sec. 3):* Defines `OWNER`, `PRINCIPAL`, `TEACHER`, `PARENT`.
   - *Phase 1 `schema.prisma`:* Defines `OWNER`, `PRINCIPAL`, `TEACHER`, **`STUDENT`**, `PARENT` — omitting `STAFF` (`office`/`guard`) and adding `STUDENT`.
2. **Conflict — Platform Admin Route Path (`/platform-admin` vs `/admin`):**
   - *Project Guide (Sec. 2, 13):* Refers to `/platform-admin`.
   - *Architecture Spec (Sec. 2, 3, 6) & `apps/web`:* Uses `/admin/*` and `/api/v1/admin/*`.
3. **Conflict — User Login Identifier (`email/mobile` vs `email` only):**
   - *Project Guide (Sec. 3, 4D, 4E):* Parents and Teachers log in primarily with **mobile number** (`email/mobile`), and Parents are auto-created on student admission using `parent_mobile` (without requiring email).
   - *Phase 1 `schema.prisma` (`User`):* Requires `email String @unique` and makes `phone String?` optional/non-unique, which blocks mobile-only parent/teacher onboarding.
4. **Conflict — `Tenant` / `School` Institution Types & Timings:**
   - *Existing `/admin/institutions` & Phase 1 `schema.prisma`:* Supports `InstitutionType` (`SCHOOL | COLLEGE`) and stores `schoolStartTime`, `schoolEndTime`, `attendanceCutoffTime` in `TenantSettings`, whereas `paid_until` and `is_demo` are not yet on `Tenant`.
5. **Dual Route Tree in `apps/web`:**
   - Principal pages exist in duplicate at both `/` (`classes`, `students`, etc.) and `/school-admin/*`.
6. **Backend Enforcement Missing (`PR-001`–`PR-008`):**
   - No JWT/session auth, no `RolesGuard`, no `TenantStatusGuard`, no `apiClient` integration, and `MockTenantMiddleware` disables itself in `production`.

---

## 9. Recommended Implementation Sequence (Aligned to Project Guide Sec. 12 & Architecture Spec)

1. **Resolve Spec Conflicts First (Pre-Phase 2 Alignment):** Confirm `RoleCode` (`STAFF` vs `STUDENT`), `User` login identifier (`email` + `mobile`), `Tenant` fields (`isDemo`, `paidUntil`), and canonical route prefixes (`/admin` vs `/platform-admin`, `/` vs `/school-admin`).
2. **Phase 2 — Database Completion (Part A) & Auth/Security Foundation:**
   - Extend `schema.prisma` for `mobile` login, `isDemo`, `paidUntil`, and `STAFF` role (if confirmed), plus provision PostgreSQL and run `prisma:migrate:deploy` + `database.integration.spec.ts`.
   - Implement `AuthModule` (scrypt/argon2id password hashing, JWT + `RefreshToken` rotation, separate Owner login route, role-hinted School login returning DB role), `JwtAuthGuard`, `RolesGuard`, `TenantStatusGuard` (blocking all School roles when `SUSPENDED`), and Next.js `middleware.ts`.
3. **Phase 3 — Core Academic & Operations Backend + Principal Integration:**
   - Implement Prisma models and tenant-scoped REST APIs in dependency order: `Classes & Subjects` → `Teachers / Staff & Assignments` → `Students & Parent Auto-Onboarding` → `Attendance & Gate Scans` → `Diary, Leave Requests & Notices` → `Fees (idempotent invoices & receipts)` → `Exams & Publish Gate` → `Chat & Sent Messages` → `School Setup & Dashboard`.
4. **Phase 4 — Subscription & Payment Screenshot Bridge + Platform Admin Backend:**
   - Implement `SchoolRequest`, `Plan`, `Subscription`, and `SubscriptionPayment` (screenshot upload) APIs + Owner approve/reject/suspend/reactivate endpoints, then connect `/admin/*` and `/subscription` to `apiClient`.
5. **Phase 5 — Teacher Portal (Mode C) & Parent Portal (Mode D):**
   - Build scoped mobile-first Teacher views and Parent views (with sibling child switcher).
6. **Phase 6 — Realtime, Notification Matrix, WhatsApp Mirror & Full E2E Regression:**
   - Add realtime updates/unread badges, notification dispatch + `sent_message` audit, optional WhatsApp mirror, and end-to-end cross-panel + tenant-isolation tests.
