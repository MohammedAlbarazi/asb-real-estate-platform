-- CreateTable
CREATE TABLE "Property" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "published" BOOLEAN NOT NULL DEFAULT true,
    "title" TEXT,
    "description" TEXT,
    "location" TEXT,
    "propertyType" TEXT,
    "city" TEXT,
    "areaSqm" INTEGER,
    "priceAmount" INTEGER,
    "priceUnit" TEXT,
    "priceOnRequest" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "PropertyImage" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "propertyId" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "storageKey" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "PropertyImage_propertyId_fkey" FOREIGN KEY ("propertyId") REFERENCES "Property" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_SellerSubmission" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "propertyType" TEXT NOT NULL,
    "submitterRole" TEXT,
    "deedType" TEXT,
    "city" TEXT,
    "district" TEXT,
    "areaSqm" INTEGER,
    "propertyAge" TEXT,
    "askingPrice" INTEGER,
    "negotiable" BOOLEAN NOT NULL DEFAULT false,
    "description" TEXT,
    "status" TEXT NOT NULL DEFAULT 'NEW',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_SellerSubmission" ("areaSqm", "askingPrice", "city", "createdAt", "deedType", "description", "district", "id", "name", "negotiable", "phone", "propertyAge", "propertyType", "status", "submitterRole", "updatedAt") SELECT "areaSqm", "askingPrice", "city", "createdAt", "deedType", "description", "district", "id", "name", "negotiable", "phone", "propertyAge", "propertyType", "status", "submitterRole", "updatedAt" FROM "SellerSubmission";
DROP TABLE "SellerSubmission";
ALTER TABLE "new_SellerSubmission" RENAME TO "SellerSubmission";
CREATE INDEX "SellerSubmission_status_createdAt_idx" ON "SellerSubmission"("status", "createdAt");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE UNIQUE INDEX "Property_slug_key" ON "Property"("slug");

-- CreateIndex
CREATE INDEX "Property_published_sortOrder_idx" ON "Property"("published", "sortOrder");

-- CreateIndex
CREATE INDEX "PropertyImage_propertyId_sortOrder_idx" ON "PropertyImage"("propertyId", "sortOrder");
