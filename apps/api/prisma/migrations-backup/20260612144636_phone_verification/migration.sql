-- CreateEnum
CREATE TYPE "public"."VerificationPurpose" AS ENUM ('REGISTER', 'RESET_PASSWORD');

-- DropIndex
DROP INDEX "public"."User_email_key";

-- CreateTable
CREATE TABLE "public"."VerificationCode" (
    "id" TEXT NOT NULL,
    "phoneNumber" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "purpose" "public"."VerificationPurpose" NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "usedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "VerificationCode_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "VerificationCode_phoneNumber_idx" ON "public"."VerificationCode"("phoneNumber");
