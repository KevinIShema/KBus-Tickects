-- AlterTable
ALTER TABLE "public"."Route" ADD COLUMN     "boardingPointNormalized" TEXT,
ADD COLUMN     "destinationNormalized" TEXT,
ADD COLUMN     "isActive" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "originNormalized" TEXT;
