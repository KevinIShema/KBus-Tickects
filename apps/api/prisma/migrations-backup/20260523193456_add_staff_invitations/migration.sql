-- CreateTable
CREATE TABLE "public"."StaffInvitation" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phoneNumber" TEXT,
    "fullName" TEXT,
    "role" "public"."UserRole" NOT NULL,
    "operatorId" TEXT,
    "tokenHash" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "acceptedAt" TIMESTAMP(3),
    "invitedByUserId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StaffInvitation_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "StaffInvitation_tokenHash_key" ON "public"."StaffInvitation"("tokenHash");

-- CreateIndex
CREATE INDEX "StaffInvitation_email_idx" ON "public"."StaffInvitation"("email");

-- CreateIndex
CREATE INDEX "StaffInvitation_operatorId_idx" ON "public"."StaffInvitation"("operatorId");

-- CreateIndex
CREATE INDEX "StaffInvitation_status_idx" ON "public"."StaffInvitation"("status");

-- CreateIndex
CREATE INDEX "StaffInvitation_expiresAt_idx" ON "public"."StaffInvitation"("expiresAt");
