import { HoursEditor } from "@/features/schedule/hours-editor";
import { ShopGate } from "@/features/shop/shop-gate";

export const instant = false;

export default function ShopHoursPage() {
  return (
    <ShopGate allow={["OWNER"]}>
      <HoursEditor />
    </ShopGate>
  );
}
