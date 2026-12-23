import { ShopGate } from "@/features/shop/shop-gate";
import { HolidayList } from "@/features/schedule/holiday-list";

export const instant = false;

export default function ShopHolidaysPage() {
  return (
    <ShopGate allow={["OWNER"]}>
      <HolidayList />
    </ShopGate>
  );
}
