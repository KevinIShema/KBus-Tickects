/*
  Warnings:

  - You are about to drop the column `usedAt` on the `VerificationCode` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "public"."VerificationCode_phoneNumber_idx";

-- AlterTable
ALTER TABLE "public"."VerificationCode" DROP COLUMN "usedAt",
ADD COLUMN     "used" BOOLEAN NOT NULL DEFAULT false;
