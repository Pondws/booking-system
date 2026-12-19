/*
  Warnings:

  - The primary key for the `BusinessHour` table will be changed. If it partially fails, the table could be left without primary key constraint.

*/
-- AlterTable
ALTER TABLE "BusinessHour" DROP CONSTRAINT "BusinessHour_pkey",
ADD COLUMN     "id" UUID NOT NULL DEFAULT uuidv7(),
ADD CONSTRAINT "BusinessHour_pkey" PRIMARY KEY ("id");

-- CreateIndex
CREATE INDEX "BusinessHour_shopId_weekday_idx" ON "BusinessHour"("shopId", "weekday");

CREATE EXTENSION IF NOT EXISTS btree_gist;

ALTER TABLE "BusinessHour"
  ADD CONSTRAINT "BusinessHour_no_overlap"
  EXCLUDE USING gist (
    "shopId" WITH =,
    "weekday" WITH =,
    int4range("openMin", "closeMin") WITH &&
  );