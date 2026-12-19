-- AlterTable
ALTER TABLE "Shop" ADD COLUMN     "bookAheadDays" INTEGER NOT NULL DEFAULT 30,
ADD COLUMN     "cancelBeforeHours" INTEGER NOT NULL DEFAULT 2,
ADD COLUMN     "remindBeforeHours" INTEGER NOT NULL DEFAULT 24;

-- CreateTable
CREATE TABLE "BusinessHour" (
    "shopId" UUID NOT NULL,
    "weekday" INTEGER NOT NULL,
    "openMin" INTEGER NOT NULL,
    "closeMin" INTEGER NOT NULL,

    CONSTRAINT "BusinessHour_pkey" PRIMARY KEY ("shopId","weekday")
);

-- CreateTable
CREATE TABLE "Holiday" (
    "id" UUID NOT NULL DEFAULT uuidv7(),
    "shopId" UUID NOT NULL,
    "startDate" DATE NOT NULL,
    "endDate" DATE NOT NULL,
    "note" TEXT,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Holiday_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Holiday_shopId_startDate_idx" ON "Holiday"("shopId", "startDate");

-- AddForeignKey
ALTER TABLE "BusinessHour" ADD CONSTRAINT "BusinessHour_shopId_fkey" FOREIGN KEY ("shopId") REFERENCES "Shop"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Holiday" ADD CONSTRAINT "Holiday_shopId_fkey" FOREIGN KEY ("shopId") REFERENCES "Shop"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "BusinessHour"
    ADD CONSTRAINT "BusinessHour_weekday_iso" CHECK ("weekday" BETWEEN 1 AND 7),
    ADD CONSTRAINT "BusinessHour_range" CHECK ("openMin" >= 0 AND "closeMin" <= 1440 AND "closeMin" > "openMin");

ALTER TABLE "Holiday"
    ADD CONSTRAINT "Holiday_dates" CHECK ("endDate" >= "startDate"),
    ADD CONSTRAINT "Holiday_note_len" CHECK ("note" IS NULL OR char_length("note") <= 200);

ALTER TABLE "Shop"
    ADD CONSTRAINT "Shop_cancel_hours" CHECK ("cancelBeforeHours" BETWEEN 0 AND 168),
    ADD CONSTRAINT "Shop_remind_hours" CHECK ("remindBeforeHours" BETWEEN 0 AND 168),
    ADD CONSTRAINT "Shop_book_ahead" CHECK ("bookAheadDays" BETWEEN 1 AND 365);
