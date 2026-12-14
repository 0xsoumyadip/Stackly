/*
  Warnings:

  - Added the required column `e2bSandboxId` to the `Sandbox` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Sandbox" ADD COLUMN     "e2bSandboxId" TEXT NOT NULL;
