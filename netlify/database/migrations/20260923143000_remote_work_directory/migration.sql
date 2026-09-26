-- AlterTable
ALTER TABLE "guide_categories" ADD COLUMN     "bannerImageUrl" TEXT,
ADD COLUMN     "canonicalUrl" TEXT,
ADD COLUMN     "featured" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "iconKey" TEXT,
ADD COLUMN     "imageUrl" TEXT,
ADD COLUMN     "isDirectory" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "ogDescription" TEXT,
ADD COLUMN     "ogTitle" TEXT,
ADD COLUMN     "shortDescription" TEXT,
ADD COLUMN     "socialImageUrl" TEXT;

-- AlterTable
ALTER TABLE "platforms" ADD COLUMN     "applicationProcess" TEXT,
ADD COLUMN     "applicationUrl" TEXT,
ADD COLUMN     "assessmentInformation" TEXT,
ADD COLUMN     "availabilityStatus" TEXT NOT NULL DEFAULT 'CHECK_OFFICIAL',
ADD COLUMN     "canonicalUrl" TEXT,
ADD COLUMN     "commonIssues" TEXT,
ADD COLUMN     "countries" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "coverImageUrl" TEXT,
ADD COLUMN     "eligibility" TEXT,
ADD COLUMN     "equipment" TEXT,
ADD COLUMN     "faq" JSONB,
ADD COLUMN     "lastReviewedAt" TIMESTAMP(3),
ADD COLUMN     "minimumPayout" TEXT,
ADD COLUMN     "ogDescription" TEXT,
ADD COLUMN     "ogTitle" TEXT,
ADD COLUMN     "paymentFrequency" TEXT,
ADD COLUMN     "paymentMethods" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "projectTypes" TEXT,
ADD COLUMN     "socialImageUrl" TEXT,
ADD COLUMN     "tips" TEXT,
ADD COLUMN     "verificationRequirements" TEXT,
ADD COLUMN     "withdrawalInformation" TEXT;

-- AlterTable
ALTER TABLE "sections" ADD COLUMN     "directorySettings" JSONB;

-- CreateTable
CREATE TABLE "_PlatformCategories" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_PlatformCategories_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "_GuidePlatforms" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_GuidePlatforms_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "_GuideCategories" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_GuideCategories_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE INDEX "_PlatformCategories_B_index" ON "_PlatformCategories"("B");

-- CreateIndex
CREATE INDEX "_GuidePlatforms_B_index" ON "_GuidePlatforms"("B");

-- CreateIndex
CREATE INDEX "_GuideCategories_B_index" ON "_GuideCategories"("B");

-- CreateIndex
CREATE INDEX "guide_categories_sectionId_isDirectory_isActive_displayOrde_idx" ON "guide_categories"("sectionId", "isDirectory", "isActive", "displayOrder");

-- CreateIndex
CREATE INDEX "platforms_sectionId_status_displayOrder_idx" ON "platforms"("sectionId", "status", "displayOrder");

-- CreateIndex
CREATE INDEX "platforms_sectionId_status_featured_idx" ON "platforms"("sectionId", "status", "featured");

-- CreateIndex
CREATE INDEX "platforms_countries_idx" ON "platforms" USING GIN ("countries");

-- CreateIndex
CREATE INDEX "platforms_paymentMethods_idx" ON "platforms" USING GIN ("paymentMethods");

-- AddForeignKey
ALTER TABLE "_PlatformCategories" ADD CONSTRAINT "_PlatformCategories_A_fkey" FOREIGN KEY ("A") REFERENCES "guide_categories"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_PlatformCategories" ADD CONSTRAINT "_PlatformCategories_B_fkey" FOREIGN KEY ("B") REFERENCES "platforms"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_GuidePlatforms" ADD CONSTRAINT "_GuidePlatforms_A_fkey" FOREIGN KEY ("A") REFERENCES "guides"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_GuidePlatforms" ADD CONSTRAINT "_GuidePlatforms_B_fkey" FOREIGN KEY ("B") REFERENCES "platforms"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_GuideCategories" ADD CONSTRAINT "_GuideCategories_A_fkey" FOREIGN KEY ("A") REFERENCES "guides"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_GuideCategories" ADD CONSTRAINT "_GuideCategories_B_fkey" FOREIGN KEY ("B") REFERENCES "guide_categories"("id") ON DELETE CASCADE ON UPDATE CASCADE;
