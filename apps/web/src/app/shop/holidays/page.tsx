import { ShopGate } from "@/features/shop/shop-gate";
import { HolidayList } from "@/features/schedule/holiday-list";
import { AddHolidayButton } from "@/features/schedule/้holiday-button";

export const instant = false;

export default function ShopHolidaysPage() {
  return (
    <ShopGate allow={["OWNER"]}>
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold">วันหยุด</h1>
            <p className="text-sm text-muted-foreground">
              วันที่ร้านปิดทั้งวัน แสดงเฉพาะวันหยุดที่ยังไม่ผ่านไป
            </p>
          </div>
          <AddHolidayButton />
        </div>

        <HolidayList />
      </div>
    </ShopGate>
  );
}
