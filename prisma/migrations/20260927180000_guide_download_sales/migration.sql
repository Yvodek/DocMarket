CREATE TABLE "guide_downloads" (
 "id" TEXT PRIMARY KEY, "guideId" TEXT NOT NULL UNIQUE REFERENCES "guides"("id") ON DELETE CASCADE,
 "fileKey" TEXT NOT NULL, "fileName" TEXT NOT NULL, "previewKey" TEXT,
 "priceCents" INTEGER NOT NULL CHECK ("priceCents" > 0), "currency" TEXT NOT NULL DEFAULT 'KES',
 "enabled" BOOLEAN NOT NULL DEFAULT false, "updatedAt" TIMESTAMP(3) NOT NULL
);
CREATE TABLE "manual_payment_methods" (
 "id" TEXT PRIMARY KEY, "kind" TEXT NOT NULL, "label" TEXT NOT NULL, "destination" TEXT NOT NULL,
 "account" TEXT, "network" TEXT, "instructions" TEXT, "enabled" BOOLEAN NOT NULL DEFAULT false,
 "displayOrder" INTEGER NOT NULL DEFAULT 0, "updatedAt" TIMESTAMP(3) NOT NULL
);
CREATE TABLE "guide_orders" (
 "id" TEXT PRIMARY KEY, "guideId" TEXT NOT NULL REFERENCES "guides"("id") ON DELETE RESTRICT,
 "title" TEXT NOT NULL, "fileKey" TEXT NOT NULL, "fileName" TEXT NOT NULL,
 "name" TEXT NOT NULL, "email" TEXT NOT NULL, "tokenHash" TEXT NOT NULL UNIQUE,
 "status" TEXT NOT NULL DEFAULT 'PENDING' CHECK ("status" IN ('PENDING','SUBMITTED','CONFIRMED','REJECTED','REVOKED')),
 "amountCents" INTEGER NOT NULL CHECK ("amountCents" > 0), "currency" TEXT NOT NULL,
 "methodId" TEXT NOT NULL, "methodSnapshot" JSONB NOT NULL,
 "paymentReference" TEXT, "verifiedReference" TEXT UNIQUE, "confirmedBy" TEXT,
 "confirmedAt" TIMESTAMP(3), "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 "expiresAt" TIMESTAMP(3) NOT NULL
);
CREATE INDEX "guide_orders_status_createdAt_idx" ON "guide_orders"("status", "createdAt");
CREATE INDEX "guide_orders_email_createdAt_idx" ON "guide_orders"("email", "createdAt");
ALTER TABLE "guide_downloads" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "manual_payment_methods" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "guide_orders" ENABLE ROW LEVEL SECURITY;
