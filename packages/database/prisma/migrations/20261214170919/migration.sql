/*
  Warnings:

  - The values [RESUMEING] on the enum `SandboxStatus` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "SandboxStatus_new" AS ENUM ('RUNNING', 'PAUSED', 'RESUMED', 'STOPPED', 'TERMINATED');
ALTER TABLE "Sandbox" ALTER COLUMN "status" TYPE "SandboxStatus_new" USING ("status"::text::"SandboxStatus_new");
ALTER TYPE "SandboxStatus" RENAME TO "SandboxStatus_old";
ALTER TYPE "SandboxStatus_new" RENAME TO "SandboxStatus";
DROP TYPE "public"."SandboxStatus_old";
COMMIT;
