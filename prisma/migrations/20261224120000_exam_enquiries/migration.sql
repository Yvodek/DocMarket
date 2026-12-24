-- CreateEnum
CREATE TYPE "ExamEnquiryStatus" AS ENUM ('NEW', 'CONTACTED', 'CLOSED', 'SPAM');

-- CreateTable
CREATE TABLE "exam_enquiries" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "exam" TEXT NOT NULL,
    "interest" TEXT NOT NULL,
    "contactMethod" TEXT NOT NULL,
    "phone" TEXT,
    "message" TEXT,
    "sourcePath" TEXT,
    "consentAt" TIMESTAMP(3) NOT NULL,
    "status" "ExamEnquiryStatus" NOT NULL DEFAULT 'NEW',
    "adminNote" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "exam_enquiries_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "exam_enquiries_status_createdAt_idx" ON "exam_enquiries"("status", "createdAt");

-- CreateIndex
CREATE INDEX "exam_enquiries_email_createdAt_idx" ON "exam_enquiries"("email", "createdAt");

