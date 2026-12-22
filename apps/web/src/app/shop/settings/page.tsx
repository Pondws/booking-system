import { SettingsSection } from "../../../features/shop/settings-form";
import { ShopGate } from "../../../features/shop/shop-gate";

export default function ShopSettingsPage() {
  return (
    <ShopGate allow={["OWNER"]}>
      <div className="flex flex-col gap-5">
        <div>
          <h1 className="text-2xl font-semibold">กติกาการจอง</h1>
          <p className="text-sm text-muted-foreground">
            ใช้กับการจองใหม่ทั้งหมดของร้าน
          </p>
        </div>
        <SettingsSection />
      </div>
    </ShopGate>
  );
}
