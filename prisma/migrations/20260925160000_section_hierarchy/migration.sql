-- AlterTable
ALTER TABLE "sections" ADD COLUMN     "parentId" TEXT;

-- AddForeignKey
ALTER TABLE "sections" ADD CONSTRAINT "sections_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "sections"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
