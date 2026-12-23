-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Property" (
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
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_Property" ("areaSqm", "city", "createdAt", "description", "id", "location", "priceAmount", "priceUnit", "propertyType", "published", "slug", "sortOrder", "title", "updatedAt") SELECT "areaSqm", "city", "createdAt", "description", "id", "location", "priceAmount", "priceUnit", "propertyType", "published", "slug", "sortOrder", "title", "updatedAt" FROM "Property";
DROP TABLE "Property";
ALTER TABLE "new_Property" RENAME TO "Property";
CREATE UNIQUE INDEX "Property_slug_key" ON "Property"("slug");
CREATE INDEX "Property_published_sortOrder_idx" ON "Property"("published", "sortOrder");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

