# Two-System Architecture Specification ("One Backend, Two Doors")

> **Status:** Approved Architecture Blueprint (Deferred until all frontend feature pages are finalized)  
> **Target Codebase:** `lms-saas` monorepo (`apps/web` Next.js 15 App Router + `apps/api` NestJS 11 + PostgreSQL + Prisma)  
> **Audience:** Human Engineers, AI Coding Agents, and LLMs implementing backend, auth, database, and role panels in future phases.

---

## 1. Core Architectural Principle

**"One shared backend, one shared database, one codebase — two completely separate systems (doors)."**

1. **System 1: School System (Client Product)**
   - Used by client institutions (Schools & Colleges).
   - Contains **3 user panels**: **Principal**, **Teacher**, and **Parent**.
   - Strictly multi-tenant: every institution only accesses its own `tenantId` data.
2. **System 2: Owner / Super Admin System (Software Owner Remote Control)**
   - Used **only** by the SaaS Software Owner(s).
   - Controls institutions, plans, subscription requests, payment screenshot approvals/rejections, suspensions, and reactivations.
   - **Completely invisible and inaccessible** to all School users.

---

## 2. Strict Visibility & Isolation Rules (Non-Negotiable)

| Rule | Requirement |
|---|---|
| **No Owner Links in School UI** | School login pages, sidebars, headers, footers, error pages, and navigation menus MUST NEVER contain any link, button, or reference to `/admin` or the Owner login. |
| **Dedicated Owner Entry** | Owner login must use a separate, unlinked route/entry (e.g. dedicated Owner auth route) and must never appear as a role option on the School login screen. |
| **Server-Side Block on `/admin/*`** | Even if a Principal, Teacher, Parent, or unauthenticated user guesses `/admin` or `/api/v1/admin/*`, the server MUST reject access (`401 Unauthorized` / `403 Forbidden` or Next.js server-side redirect/not-found). Frontend hiding alone is **never** sufficient. |
| **Tenant Isolation** | `tenantId` MUST come strictly from the verified authentication session/JWT on the backend—NEVER from request bodies, query params, or untrusted headers. |
| **No Cross-Tenant Leakage** | Every database query and file access for School data MUST scope by `tenantId`. |

---

## 3. Roles & Panel Matrix

| Role | System | Panels Accessible | Scope Summary |
|---|---|---|---|
| `OWNER` (Super Admin) | System 2 (Owner) | `/admin/*` | Full platform control: institutions, plans, subscription requests, payment proof approval/rejection, suspend/reactivate schools. |
| `PRINCIPAL` (School Admin) | System 1 (School) | Principal Panel (`/`, `/school-admin/*`) | Manages own school's classes, students, teachers, attendance, gate, diary, fees, exams, notices, setup. **Subscription:** read-only view of own plan/status + **upload payment screenshot** only. |
| `TEACHER` | System 1 (School) | Teacher Panel *(future)* | Scoped to own school (`tenantId`) and assigned classes/subjects/attendance/diary/exams. Zero access to subscription/billing or `/admin/*`. |
| `PARENT` | System 1 (School) | Parent Panel *(future)* | Scoped to own school (`tenantId`) and linked children (attendance, diary, fees, notices, results). Zero access to subscription/billing or `/admin/*`. |

---

## 4. Tenant Suspension & Reactivation Lifecycle

Suspension is a **tenant-wide kill switch** controlled exclusively by the Owner System:

1. **Active Institution:**
   - Principal, Teacher, and Parent logins and API calls succeed normally (subject to their own role permissions and individual user `isActive` status).
2. **Suspended Institution (e.g., unpaid subscription):**
   - Owner suspends the institution from `/admin/institutions/[id]` with a mandatory reason.
   - **Immediate Lockout:** All **3 panels** (`PRINCIPAL`, `TEACHER`, `PARENT`) belonging to that `tenantId` are blocked at the backend guard/auth layer (`403 Forbidden` with a clear suspension notice) and cannot access any school data or perform actions.
   - All existing school data (students, attendance, fees, exams, etc.) is **preserved** (never deleted).
3. **Reactivated Institution (after payment approval):**
   - Owner approves payment / reactivates the institution.
   - Principal, Teacher, and Parent panels regain access.
   - **Safety Rule:** Reactivating an institution MUST NOT automatically re-enable individually disabled user accounts (`user.isActive === false`).

---

## 5. Subscription & Payment Screenshot Workflow

This is the **only** bridge between the School System and the Owner System:

### Step A — School Principal Side (Read-Only + Upload Proof)
1. Principal opens their Subscription page (`/subscription` or `/school-admin/subscription`).
2. Principal can view:
   - Current plan name, status (`Active`, `Expiring Soon`, `Expired`, `Suspended`), start date, expiry date, and usage vs. limits.
   - Payment submission history & status (`Pending Review`, `Approved`, `Rejected`) with any rejection note.
3. Principal can submit a **Renewal / Payment Request** by:
   - Selecting renewal/requested plan or billing cycle (if requesting renewal/upgrade).
   - **Uploading a payment screenshot** (image/PDF proof) + optional transaction reference/note.
4. **Restrictions:** Principal CANNOT approve payments, CANNOT extend expiry dates, CANNOT edit plan prices/limits, and CANNOT change subscription status.

### Step B — Owner / Super Admin Side (Review & Control)
1. Owner views all incoming **Subscription Requests & Payment Proofs** in `/admin/subscriptions` and `/admin/payments` (and `/admin/institutions/[id]`).
2. Owner inspects the uploaded payment screenshot and transaction details.
3. Owner takes one of two actions:
   - **Approve Payment / Request:**
     - Marks payment proof as `Approved`.
     - Automatically extends/updates the school's subscription (`expiryDate`, `planId`, `status = Active`).
     - If the school was `Suspended` due to non-payment, allows/triggers reactivation so Principal, Teacher, and Parent panels unlock.
     - Records an audit log entry.
   - **Reject Payment / Request:**
     - Requires a rejection reason.
     - Marks payment proof as `Rejected` (visible to the Principal on their subscription page).
     - Does **not** extend the subscription.

---

## 6. Backend Implementation Blueprint (`apps/api`)

When backend & database implementation is approved, implement inside the existing NestJS 11 modular monolith:

### Required Modules & Guards
- `database/`: Prisma ORM + PostgreSQL (`Tenant`/`Institution`, `User`, `Membership`, `Plan`, `Subscription`, `SubscriptionRequest`, `PaymentProof`, plus school academic models).
- `auth/`: JWT/cookie authentication, password hashing, invitation token acceptance (24h expiry, single-use), separate Owner auth vs School auth validation.
- `common/guards/`:
  - `JwtAuthGuard` — verifies authenticated user & populates `TenantContextService` from trusted token/session (replacing `MockTenantMiddleware`).
  - `RolesGuard` — enforces `@Roles('OWNER')` on all `/api/v1/admin/*` endpoints and `@Roles('PRINCIPAL' | 'TEACHER' | 'PARENT')` on school endpoints.
  - `TenantStatusGuard` — rejects requests (`403`) for any `School` user whose `institution.status !== 'Active'` (locks out Principal, Teacher, Parent on suspension).
- `admin/` (or owner-scoped controllers under `/api/v1/admin/*`): protected strictly by `@Roles('OWNER')`.
- `subscriptions/` & `payments/`:
  - School endpoint (`@Roles('PRINCIPAL')`): `GET /api/v1/school/subscription`, `POST /api/v1/school/subscription/payment-proof` (stores screenshot securely, scoped to `tenantId`).
  - Owner endpoints (`@Roles('OWNER')`): list pending requests/screenshots, approve/reject payment, suspend/reactivate institution.

---

## 7. Frontend Implementation Blueprint (`apps/web`)

1. **Preserve Current UI Prototype:**
   - Existing `/admin/*` pages (`AdminStoreProvider`) = **Owner System UI**.
   - Existing `/`, `/classes`, `/students`, `/teachers`, `/attendance`, `/gate-attendance`, `/diary`, `/fees`, `/exams`, `/leave-requests`, `/notices`, `/parents`, `/chat`, `/messages`, `/school-setup`, `/subscription` (and `/school-admin/*`) = **Principal Panel UI** (`SchoolAdminStoreProvider`).
   - Future Teacher & Parent panels will live under dedicated School routes (e.g. `/teacher/*`, `/parent/*`) sharing the School system's auth and tenant context.
2. **Replace `localStorage` Mock Stores with `apiClient` + TanStack Query:**
   - Connect UI components to NestJS REST endpoints via `apps/web/src/lib/api-client.ts`.
3. **Route & Layout Separation:**
   - Next.js Middleware / Server Component auth checks MUST verify session role before rendering `/admin/*` (redirecting non-Owner users away without leaking admin data).
   - School login page must NEVER link to `/admin`.

---

## 8. Strict Instructions for Future Implementing Agents / LLMs

When asked to implement this architecture after frontend pages are finalized:

1. **DO NOT** merge Owner (`/admin/*`) and School navigation, layouts, or login flows.
2. **DO NOT** add any "Admin Login" or "Super Admin" link on the School login page or School sidebars.
3. **DO NOT** trust `tenantId` from request body, query string, or client headers. Always derive `tenantId` from the authenticated user's server-side session/membership.
4. **DO NOT** allow `PRINCIPAL`, `TEACHER`, or `PARENT` roles to access `/api/v1/admin/*` or `/admin/*`.
5. **DO NOT** allow `PRINCIPAL` to self-approve subscriptions or payment proofs—only view subscription and upload payment screenshots.
6. **DO** enforce tenant suspension across all 3 school roles (`PRINCIPAL`, `TEACHER`, `PARENT`) at the backend guard level.
7. **DO** preserve all school records on suspension and never re-enable individually disabled user accounts upon reactivation.
8. **DO** store uploaded payment screenshots with tenant-scoped access control (only the uploading Principal's tenant and the `OWNER` can view them).
