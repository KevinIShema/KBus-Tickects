-- AlterTable
ALTER TABLE "public"."Bus" ADD COLUMN     "createdByUserId" TEXT;

-- AlterTable
ALTER TABLE "public"."Route" ADD COLUMN     "createdByUserId" TEXT;

-- CreateIndex
CREATE INDEX "Bus_createdByUserId_idx" ON "public"."Bus"("createdByUserId");

-- CreateIndex
CREATE INDEX "Route_createdByUserId_idx" ON "public"."Route"("createdByUserId");

-- AddForeignKey
ALTER TABLE "public"."Bus" ADD CONSTRAINT "Bus_createdByUserId_fkey" FOREIGN KEY ("createdByUserId") REFERENCES "public"."User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Route" ADD CONSTRAINT "Route_createdByUserId_fkey" FOREIGN KEY ("createdByUserId") REFERENCES "public"."User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
