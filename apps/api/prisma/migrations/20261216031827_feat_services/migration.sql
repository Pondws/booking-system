-- CreateEnum
CREATE TYPE "Status" AS ENUM ('ACTIVE', 'INACTIVE');

-- CreateTable
CREATE TABLE "Service" (
    "id" UUID NOT NULL DEFAULT uuidv7(),
    "shopId" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "durationMin" INTEGER NOT NULL,
    "price" DECIMAL(10,2) NOT NULL,
    "status" "Status" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "Service_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Service_shopId_name_key" ON "Service"("shopId", "name");

-- AddForeignKey
ALTER TABLE "Service" ADD CONSTRAINT "Service_shopId_fkey" FOREIGN KEY ("shopId") REFERENCES "Shop"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "Service" ADD CONSTRAINT "Service_duration_range"
    CHECK ("durationMin" BETWEEN 5 AND 480);

ALTER TABLE "Service" ADD CONSTRAINT "Service_price_nonnegative"
    CHECK (price >= 0);

ALTER TABLE "Service" ADD CONSTRAINT "Service_name_trimmed"
    CHECK (name = btrim(name) AND length(name) BETWEEN 1 AND 100);