import { Suspense } from "react";

import { ShopRoute } from "@/features/storefront/shop-route";
import { ShopSkeleton } from "@/features/storefront/shop-view";

export default function ShopPage() {
  return (
    <main className="min-h-screen bg-background">
      <Suspense fallback={<ShopSkeleton />}>
        <ShopRoute />
      </Suspense>
    </main>
  );
}
