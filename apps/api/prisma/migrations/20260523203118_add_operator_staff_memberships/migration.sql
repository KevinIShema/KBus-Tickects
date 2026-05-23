-- CreateTable
CREATE TABLE "public"."OperatorStaff" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "operatorId" TEXT NOT NULL,
    "role" "public"."UserRole" NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "OperatorStaff_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "OperatorStaff_operatorId_idx" ON "public"."OperatorStaff"("operatorId");

-- CreateIndex
CREATE INDEX "OperatorStaff_userId_idx" ON "public"."OperatorStaff"("userId");

-- CreateIndex
CREATE INDEX "OperatorStaff_role_idx" ON "public"."OperatorStaff"("role");

-- CreateIndex
CREATE INDEX "OperatorStaff_isActive_idx" ON "public"."OperatorStaff"("isActive");

-- CreateIndex
CREATE UNIQUE INDEX "OperatorStaff_userId_operatorId_role_key" ON "public"."OperatorStaff"("userId", "operatorId", "role");

-- AddForeignKey
ALTER TABLE "public"."OperatorStaff" ADD CONSTRAINT "OperatorStaff_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."OperatorStaff" ADD CONSTRAINT "OperatorStaff_operatorId_fkey" FOREIGN KEY ("operatorId") REFERENCES "public"."Operator"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
