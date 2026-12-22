import { ShopGate } from "@/features/shop/shop-gate";
import { ShopServicesTable } from "@/features/catalog/shop-services-table";
import { AddServiceButton } from "@/features/catalog/service-dialog-button";

export const instant = false;

export default function ShopServicesPage() {
  return (
    <ShopGate allow={["OWNER"]}>
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold">บริการ</h1>
            <p className="text-sm text-muted-foreground">
              บริการที่มีคิวแล้วลบไม่ได้ ให้ปิดชั่วคราวแทน
            </p>
          </div>
          <AddServiceButton />
        </div>

        <ShopServicesTable />
      </div>
    </ShopGate>
  );
}
