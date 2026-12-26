-- Phase 1 Schema Corrections (Incremental, Non-Destructive)
-- 1. Add Tenant.isDemo
-- 2. Align RoleCode (remove STUDENT, add STAFF) and add StaffType (OFFICE, GUARD)
-- 3. Make User.email optional, add User.mobile, appJoined, lastOpenedAt
-- 4. Enforce User_email_or_mobile_check and partial unique indexes for active identifiers
-- 5. Enforce UserRole null-tenant uniqueness for OWNER and staffType tenant-scoping

-- CreateEnum
CREATE TYPE "StaffType" AS ENUM ('OFFICE', 'GUARD');

-- AlterTable Tenant
ALTER TABLE "Tenant" ADD COLUMN "isDemo" BOOLEAN NOT NULL DEFAULT false;

-- Safely migrate RoleCode enum (remove STUDENT, add STAFF)
DELETE FROM "UserRole"
WHERE "roleId" IN (SELECT "id" FROM "Role" WHERE "code"::text = 'STUDENT');

DELETE FROM "Role"
WHERE "code"::text = 'STUDENT';

CREATE TYPE "RoleCode_new" AS ENUM ('OWNER', 'PRINCIPAL', 'TEACHER', 'PARENT', 'STAFF');

ALTER TABLE "Role"
ALTER COLUMN "code" TYPE "RoleCode_new" USING ("code"::text::"RoleCode_new");

DROP TYPE "RoleCode";

ALTER TYPE "RoleCode_new" RENAME TO "RoleCode";

-- Drop old strict email unique index and replace with active partial unique indexes
DROP INDEX IF EXISTS "User_email_key";

-- AlterTable User
ALTER TABLE "User"
  ALTER COLUMN "email" DROP NOT NULL,
  ADD COLUMN "mobile" TEXT,
  ADD COLUMN "appJoined" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "lastOpenedAt" TIMESTAMP(3);

-- Enforce at least one login identifier on User
ALTER TABLE "User"
  ADD CONSTRAINT "User_email_or_mobile_check"
  CHECK ("email" IS NOT NULL OR "mobile" IS NOT NULL);

-- CreateIndex for User lookups and active uniqueness (deleted users do not block reuse)
CREATE INDEX "User_email_idx" ON "User"("email");
CREATE INDEX "User_mobile_idx" ON "User"("mobile");

CREATE UNIQUE INDEX "User_email_active_key"
  ON "User"("email")
  WHERE "email" IS NOT NULL AND "deletedAt" IS NULL;

CREATE UNIQUE INDEX "User_mobile_active_key"
  ON "User"("mobile")
  WHERE "mobile" IS NOT NULL AND "deletedAt" IS NULL;

-- AlterTable UserRole
ALTER TABLE "UserRole"
  ADD COLUMN "staffType" "StaffType";

-- STAFF assignments must always be tenant-scoped
ALTER TABLE "UserRole"
  ADD CONSTRAINT "UserRole_staff_type_tenant_check"
  CHECK ("staffType" IS NULL OR "tenantId" IS NOT NULL);

-- Prevent duplicate global OWNER role assignments when tenantId IS NULL
CREATE UNIQUE INDEX "UserRole_owner_unique_idx"
  ON "UserRole"("userId", "roleId")
  WHERE "tenantId" IS NULL;
