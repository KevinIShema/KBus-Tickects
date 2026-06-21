-- AlterEnum
ALTER TYPE "public"."UserRole" ADD VALUE 'TRIP_STAFF';

-- AlterTable
ALTER TABLE "public"."Trip" ADD COLUMN     "cancelledByUserId" TEXT,
ADD COLUMN     "closedByUserId" TEXT,
ADD COLUMN     "createdByUserId" TEXT;

-- CreateIndex
CREATE INDEX "Trip_createdByUserId_idx" ON "public"."Trip"("createdByUserId");

-- CreateIndex
CREATE INDEX "Trip_closedByUserId_idx" ON "public"."Trip"("closedByUserId");

-- CreateIndex
CREATE INDEX "Trip_cancelledByUserId_idx" ON "public"."Trip"("cancelledByUserId");

-- AddForeignKey
ALTER TABLE "public"."Trip" ADD CONSTRAINT "Trip_createdByUserId_fkey" FOREIGN KEY ("createdByUserId") REFERENCES "public"."User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Trip" ADD CONSTRAINT "Trip_closedByUserId_fkey" FOREIGN KEY ("closedByUserId") REFERENCES "public"."User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Trip" ADD CONSTRAINT "Trip_cancelledByUserId_fkey" FOREIGN KEY ("cancelledByUserId") REFERENCES "public"."User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
