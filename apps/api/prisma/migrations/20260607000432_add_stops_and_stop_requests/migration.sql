-- CreateEnum
CREATE TYPE "public"."StopType" AS ENUM ('TERMINAL', 'CITY', 'TOWN', 'SUBURB', 'BORDER', 'LANDMARK');

-- CreateEnum
CREATE TYPE "public"."StopRequestStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'DUPLICATE');

-- AlterTable
ALTER TABLE "public"."Route" ADD COLUMN     "boardingStopId" TEXT,
ADD COLUMN     "destinationStopId" TEXT,
ADD COLUMN     "dropoffStopId" TEXT,
ADD COLUMN     "originStopId" TEXT;

-- CreateTable
CREATE TABLE "public"."Stop" (
    "id" TEXT NOT NULL,
    "canonicalName" TEXT NOT NULL,
    "displayName" TEXT NOT NULL,
    "shortCode" TEXT,
    "province" TEXT NOT NULL,
    "district" TEXT,
    "type" "public"."StopType" NOT NULL,
    "latitude" DECIMAL(9,6),
    "longitude" DECIMAL(9,6),
    "aliases" TEXT[],
    "popularityScore" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdByUserId" TEXT,
    "updatedByUserId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Stop_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."StopRequest" (
    "id" TEXT NOT NULL,
    "requestedName" TEXT NOT NULL,
    "requestedNormalized" TEXT,
    "requestedProvince" TEXT,
    "requestedDistrict" TEXT,
    "requestedAliases" TEXT[],
    "requestedNote" TEXT,
    "operatorId" TEXT,
    "createdByUserId" TEXT,
    "status" "public"."StopRequestStatus" NOT NULL DEFAULT 'PENDING',
    "adminCanonicalName" TEXT,
    "adminDisplayName" TEXT,
    "adminShortCode" TEXT,
    "adminProvince" TEXT,
    "adminDistrict" TEXT,
    "adminType" "public"."StopType",
    "adminAliases" TEXT[],
    "adminNote" TEXT,
    "matchedExistingStopId" TEXT,
    "approvedStopId" TEXT,
    "reviewedByUserId" TEXT,
    "reviewedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StopRequest_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Stop_shortCode_key" ON "public"."Stop"("shortCode");

-- CreateIndex
CREATE INDEX "Stop_canonicalName_idx" ON "public"."Stop"("canonicalName");

-- CreateIndex
CREATE INDEX "Stop_displayName_idx" ON "public"."Stop"("displayName");

-- CreateIndex
CREATE INDEX "Stop_province_idx" ON "public"."Stop"("province");

-- CreateIndex
CREATE INDEX "Stop_district_idx" ON "public"."Stop"("district");

-- CreateIndex
CREATE INDEX "Stop_type_idx" ON "public"."Stop"("type");

-- CreateIndex
CREATE INDEX "Stop_isActive_idx" ON "public"."Stop"("isActive");

-- CreateIndex
CREATE INDEX "Stop_popularityScore_idx" ON "public"."Stop"("popularityScore");

-- CreateIndex
CREATE INDEX "Stop_createdByUserId_idx" ON "public"."Stop"("createdByUserId");

-- CreateIndex
CREATE INDEX "Stop_updatedByUserId_idx" ON "public"."Stop"("updatedByUserId");

-- CreateIndex
CREATE INDEX "StopRequest_operatorId_idx" ON "public"."StopRequest"("operatorId");

-- CreateIndex
CREATE INDEX "StopRequest_createdByUserId_idx" ON "public"."StopRequest"("createdByUserId");

-- CreateIndex
CREATE INDEX "StopRequest_status_idx" ON "public"."StopRequest"("status");

-- CreateIndex
CREATE INDEX "StopRequest_matchedExistingStopId_idx" ON "public"."StopRequest"("matchedExistingStopId");

-- CreateIndex
CREATE INDEX "StopRequest_approvedStopId_idx" ON "public"."StopRequest"("approvedStopId");

-- CreateIndex
CREATE INDEX "StopRequest_reviewedByUserId_idx" ON "public"."StopRequest"("reviewedByUserId");

-- CreateIndex
CREATE INDEX "StopRequest_requestedName_idx" ON "public"."StopRequest"("requestedName");

-- CreateIndex
CREATE INDEX "Route_originStopId_idx" ON "public"."Route"("originStopId");

-- CreateIndex
CREATE INDEX "Route_destinationStopId_idx" ON "public"."Route"("destinationStopId");

-- CreateIndex
CREATE INDEX "Route_boardingStopId_idx" ON "public"."Route"("boardingStopId");

-- CreateIndex
CREATE INDEX "Route_dropoffStopId_idx" ON "public"."Route"("dropoffStopId");

-- AddForeignKey
ALTER TABLE "public"."Route" ADD CONSTRAINT "Route_originStopId_fkey" FOREIGN KEY ("originStopId") REFERENCES "public"."Stop"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Route" ADD CONSTRAINT "Route_destinationStopId_fkey" FOREIGN KEY ("destinationStopId") REFERENCES "public"."Stop"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Route" ADD CONSTRAINT "Route_boardingStopId_fkey" FOREIGN KEY ("boardingStopId") REFERENCES "public"."Stop"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Route" ADD CONSTRAINT "Route_dropoffStopId_fkey" FOREIGN KEY ("dropoffStopId") REFERENCES "public"."Stop"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Stop" ADD CONSTRAINT "Stop_createdByUserId_fkey" FOREIGN KEY ("createdByUserId") REFERENCES "public"."User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Stop" ADD CONSTRAINT "Stop_updatedByUserId_fkey" FOREIGN KEY ("updatedByUserId") REFERENCES "public"."User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."StopRequest" ADD CONSTRAINT "StopRequest_operatorId_fkey" FOREIGN KEY ("operatorId") REFERENCES "public"."Operator"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."StopRequest" ADD CONSTRAINT "StopRequest_createdByUserId_fkey" FOREIGN KEY ("createdByUserId") REFERENCES "public"."User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."StopRequest" ADD CONSTRAINT "StopRequest_matchedExistingStopId_fkey" FOREIGN KEY ("matchedExistingStopId") REFERENCES "public"."Stop"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."StopRequest" ADD CONSTRAINT "StopRequest_approvedStopId_fkey" FOREIGN KEY ("approvedStopId") REFERENCES "public"."Stop"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."StopRequest" ADD CONSTRAINT "StopRequest_reviewedByUserId_fkey" FOREIGN KEY ("reviewedByUserId") REFERENCES "public"."User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
