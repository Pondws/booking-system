"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import type { Role } from "@booking/shared";
import { Skeleton } from "@/components/ui/skeleton";
import { useMe } from "@/features/auth/queries";
import { Button } from "@/components/ui/button";
import { errorMessage } from "@/lib/api-client";

export function ShopGate({
  allow,
  children,
}: {
  allow: Role[];
  children: React.ReactNode;
}) {
  const { data: me, isPending, error, refetch } = useMe();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (me === null)
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [me, pathname, router]);

  if (isPending) return <Skeleton className="h-8 w-48" />;

  if (error) {
    return (
      <div role="alert" className="flex flex-col items-start gap-3">
        <p className="text-sm">{errorMessage(error)}</p>
        <Button variant="outline" onClick={() => refetch()}>
          ลองอีกครั้ง
        </Button>
      </div>
    );
  }

  if (me == null) return <Skeleton className="h-8 w-48" />;

  if (!allow.includes(me.role)) {
    return (
      <div className="flex flex-col gap-1">
        <h1 className="text-xl font-semibold">ไม่มีสิทธิ์เข้าหน้านี้</h1>
        <p className="text-sm text-muted-foreground">
          หน้านี้สำหรับ{allow.includes("STAFF") ? "ร้าน" : "เจ้าของร้าน"}เท่านั้น
        </p>
      </div>
    );
  }

  return <>{children}</>;
}
