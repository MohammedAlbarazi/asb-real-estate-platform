-- AlterTable
ALTER TABLE "Property" ADD COLUMN "highlightOrder" INTEGER;

-- Preserve a selection made with the earlier single-property control.
UPDATE "Property" SET "highlightOrder" = 1 WHERE "featured" = true;

-- CreateIndex
CREATE INDEX "Property_highlightOrder_published_idx" ON "Property"("highlightOrder", "published");
