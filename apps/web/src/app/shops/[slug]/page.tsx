import { Suspense } from "react";

import { ShopRoute } from "@/features/shop/shop-route";
import { ShopSkeleton } from "@/features/shop/shop-view";

export default function ShopPage() {
  return (
    <main className="min-h-screen bg-background">
      <Suspense fallback={<ShopSkeleton />}>
        <ShopRoute />
      </Suspense>
    </main>
  );
}
