-- AlterTable
ALTER TABLE "guide_categories" ADD COLUMN     "details" JSONB,
ADD COLUMN     "directoryType" TEXT NOT NULL DEFAULT 'PLATFORM';

-- AlterTable
ALTER TABLE "platforms" ADD COLUMN     "marketplaceDetails" JSONB;
