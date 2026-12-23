-- AlterTable
ALTER TABLE "Property" ADD COLUMN "featured" BOOLEAN NOT NULL DEFAULT false;

-- CreateIndex
CREATE INDEX "Property_featured_published_idx" ON "Property"("featured", "published");
