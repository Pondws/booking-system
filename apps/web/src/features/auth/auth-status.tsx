"use client";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useLogout, useMe } from "./queries";

export function AuthStatus() {
  const { data: me, isPending } = useMe();
  const logout = useLogout();

  if (isPending)
    return <p className="text-sm text-muted-foreground">กำลังตรวจสอบ…</p>;
  if (!me)
    return (
      <Link href="/login" className="underline">
        เข้าสู่ระบบ
      </Link>
    );

  return (
    <div className="flex items-center gap-3">
      <span>สวัสดี {me.name}</span>
      <Button
        variant="outline"
        size="sm"
        onClick={() => logout.mutate()}
        disabled={logout.isPending}
      >
        ออกจากระบบ
      </Button>
    </div>
  );
}
