-- This is an empty migration.
ALTER TABLE "BusinessHour" DROP CONSTRAINT "BusinessHour_no_overlap";

ALTER TABLE "BusinessHour"
  ADD CONSTRAINT "BusinessHour_no_overlap"
  EXCLUDE USING gist (
    "shopId" WITH =,
    "weekday" WITH =,
    int4range("openMin", "closeMin", '[]') WITH &&
  );