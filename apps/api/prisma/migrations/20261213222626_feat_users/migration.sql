-- CreateEnum
CREATE TYPE "Role" AS ENUM ('CUSTOMER', 'STAFF', 'OWNER');

-- CreateTable
CREATE TABLE "User" (
    "id" UUID NOT NULL DEFAULT uuidv7(),
    "email" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "role" "Role" NOT NULL DEFAULT 'CUSTOMER',
    "shopId" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
CREATE INDEX "User_shopId_idx" ON "User"("shopId");

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_shopId_fkey" FOREIGN KEY ("shopId") REFERENCES "Shop"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- อีเมลต้องเป็นตัวพิมพ์เล็กและไม่มีช่องว่างหัวท้าย
ALTER TABLE "User" ADD CONSTRAINT "User_email_normalized"
    CHECK (email = lower(btrim(email)));

-- customer ห้ามมีร้าน, staff/owner ต้องมีร้าน
ALTER TABLE "User" ADD CONSTRAINT "User_role_shop"
    CHECK (
        (role = 'CUSTOMER' AND "shopId" IS NULL)
        OR (role IN ('STAFF', 'OWNER') AND "shopId" IS NOT NULL)
    );
