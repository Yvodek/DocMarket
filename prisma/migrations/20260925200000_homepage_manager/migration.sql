-- AlterTable
ALTER TABLE "settings" ADD COLUMN     "homepageConfig" JSONB;

-- CreateTable
CREATE TABLE "home_features" (
    "id" TEXT NOT NULL,
    "blockKey" TEXT NOT NULL DEFAULT 'featured',
    "sourceType" TEXT NOT NULL DEFAULT 'CUSTOM',
    "guideId" TEXT,
    "platformId" TEXT,
    "resourceId" TEXT,
    "classId" TEXT,
    "title" TEXT,
    "description" TEXT,
    "imageUrl" TEXT,
    "ctaText" TEXT NOT NULL DEFAULT 'Explore',
    "ctaUrl" TEXT,
    "priority" INTEGER NOT NULL DEFAULT 1,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "isPublished" BOOLEAN NOT NULL DEFAULT false,
    "startsAt" TIMESTAMP(3),
    "endsAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "home_features_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "home_features_blockKey_isPublished_isActive_priority_idx" ON "home_features"("blockKey", "isPublished", "isActive", "priority");

-- AddForeignKey
ALTER TABLE "home_features" ADD CONSTRAINT "home_features_guideId_fkey" FOREIGN KEY ("guideId") REFERENCES "guides"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "home_features" ADD CONSTRAINT "home_features_platformId_fkey" FOREIGN KEY ("platformId") REFERENCES "platforms"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "home_features" ADD CONSTRAINT "home_features_resourceId_fkey" FOREIGN KEY ("resourceId") REFERENCES "resources"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "home_features" ADD CONSTRAINT "home_features_classId_fkey" FOREIGN KEY ("classId") REFERENCES "classes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "home_features" ADD CONSTRAINT "home_features_source_check" CHECK (
  ("sourceType" = 'CUSTOM' AND num_nonnulls("guideId", "platformId", "resourceId", "classId") = 0) OR
  ("sourceType" = 'GUIDE' AND "guideId" IS NOT NULL AND num_nonnulls("guideId", "platformId", "resourceId", "classId") = 1) OR
  ("sourceType" = 'PLATFORM' AND "platformId" IS NOT NULL AND num_nonnulls("guideId", "platformId", "resourceId", "classId") = 1) OR
  ("sourceType" = 'RESOURCE' AND "resourceId" IS NOT NULL AND num_nonnulls("guideId", "platformId", "resourceId", "classId") = 1) OR
  ("sourceType" = 'CLASS' AND "classId" IS NOT NULL AND num_nonnulls("guideId", "platformId", "resourceId", "classId") = 1)
);
ALTER TABLE "home_features" ADD CONSTRAINT "home_features_dates_check" CHECK ("endsAt" IS NULL OR "startsAt" IS NULL OR "endsAt" > "startsAt");
