-- AlterTable
ALTER TABLE "guides" ADD COLUMN     "guideTypeId" TEXT,
ADD COLUMN     "preparationTips" TEXT,
ADD COLUMN     "relatedLinks" JSONB,
ADD COLUMN     "videoUrl" TEXT;

-- AlterTable
ALTER TABLE "platforms" ADD COLUMN     "preparationHeading" TEXT NOT NULL DEFAULT 'Assessment & Test Guides';

-- CreateTable
CREATE TABLE "guide_types" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "group" TEXT NOT NULL DEFAULT 'OTHER',
    "displayOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "guide_types_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "guide_types_name_key" ON "guide_types"("name");

-- CreateIndex
CREATE UNIQUE INDEX "guide_types_slug_key" ON "guide_types"("slug");

-- AddForeignKey
ALTER TABLE "guides" ADD CONSTRAINT "guides_guideTypeId_fkey" FOREIGN KEY ("guideTypeId") REFERENCES "guide_types"("id") ON DELETE SET NULL ON UPDATE CASCADE;

INSERT INTO "guide_types" (id,name,slug,"group","displayOrder") VALUES
(gen_random_uuid()::text, 'Assessment Guide', 'assessment-guide', 'PREPARATION', 0),
(gen_random_uuid()::text, 'Test Preparation', 'test-preparation', 'PREPARATION', 1),
(gen_random_uuid()::text, 'Application Guide', 'application-guide', 'OTHER', 2),
(gen_random_uuid()::text, 'Interview Guide', 'interview-guide', 'PREPARATION', 3),
(gen_random_uuid()::text, 'Qualification Guide', 'qualification-guide', 'PREPARATION', 4),
(gen_random_uuid()::text, 'Skills Guide', 'skills-guide', 'PREPARATION', 5),
(gen_random_uuid()::text, 'Practice Guide', 'practice-guide', 'PREPARATION', 6),
(gen_random_uuid()::text, 'Getting Started Guide', 'getting-started-guide', 'OTHER', 7),
(gen_random_uuid()::text, 'Payment Guide', 'payment-guide', 'OTHER', 8),
(gen_random_uuid()::text, 'Verification Guide', 'verification-guide', 'OTHER', 9),
(gen_random_uuid()::text, 'Troubleshooting Guide', 'troubleshooting-guide', 'OTHER', 10),
(gen_random_uuid()::text, 'FAQ', 'faq', 'OTHER', 11);
