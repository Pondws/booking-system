"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { ChevronDown, LayoutDashboard, LogOut, Store } from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useLogout, useMe } from "@/features/auth/queries";

type NavbarProps = {
  /** v1: ชื่อร้าน · v2: ชื่อแพลตฟอร์ม */
  brandName?: string;
  brandHref: string;
  brandIcon?: ReactNode;
  /** ช่องกลาง: v2 ใส่ช่องค้นหา */
  children?: ReactNode;
};

export function Navbar({
  brandName,
  brandHref,
  brandIcon = <Store className="size-4" aria-hidden="true" />,
  children,
}: NavbarProps) {
  const { data: me } = useMe();
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-20 border-b bg-background/95 backdrop-blur">
      <div className="page-container flex h-16 items-center gap-4">
        <Link
          href={brandHref}
          className="flex shrink-0 items-center gap-2.5 font-bold"
        >
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            {brandIcon}
          </span>
          {brandName ?? "…"}
        </Link>

        <div className="flex flex-1 justify-center">{children}</div>

        {me ? (
          <UserMenu />
        ) : (
          <Link
            href={`/login?next=${encodeURIComponent(pathname)}`}
            className={buttonVariants({ variant: "outline" })}
          >
            เข้าสู่ระบบ
          </Link>
        )}
      </div>
    </header>
  );
}

function UserMenu() {
  const { data: me } = useMe();
  const logout = useLogout();
  const router = useRouter();
  const pathname = usePathname();

  if (!me) return null;

  const isShopUser = me.role === "OWNER" || me.role === "STAFF";
  const initial = me.name.trim().charAt(0).toUpperCase();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button variant="ghost" className="gap-2 px-2" />}
      >
        <Avatar className="size-8 rounded-lg">
          <AvatarFallback className="rounded-lg">{initial}</AvatarFallback>
        </Avatar>
        <span className="hidden max-w-32 truncate sm:inline">{me.name}</span>
        <ChevronDown
          className="size-4 text-muted-foreground"
          aria-hidden="true"
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-56">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="flex flex-col font-normal">
            <span className="truncate font-medium">{me.name}</span>
            <span className="truncate text-xs text-muted-foreground">
              {me.email}
            </span>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        {isShopUser && (
          <DropdownMenuItem onClick={() => router.push("/shop")}>
            <LayoutDashboard />
            หลังร้าน
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          disabled={logout.isPending}
          onClick={() =>
            logout.mutate(undefined, {
              onSettled: () => window.location.replace(pathname),
            })
          }
        >
          <LogOut />
          ออกจากระบบ
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
