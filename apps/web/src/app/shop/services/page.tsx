import { ShopGate } from "@/features/shop/shop-gate";
import { ServiceTable } from "@/features/catalog/services-table";

export const instant = false;

export default function ShopServicesPage() {
  return (
    <ShopGate allow={["OWNER"]}>
      <ServiceTable />
    </ShopGate>
  );
}
