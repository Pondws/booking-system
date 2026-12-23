"use client";

import { ComponentProps } from "react";
import { NavMain, NavItem } from "@/components/nav-main";
import { NavUser } from "@/components/nav-user";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar";

import { CalendarOff, Clock, Scissors, SlidersHorizontal, Store } from "lucide-react";

const navShop: NavItem[] = [
  { title: "บริการ", url: "/shop/services", icon: Scissors },
  { title: "เวลาทำการ", url: "/shop/hours", icon: Clock },
  { title: "วันหยุด", url: "/shop/holidays", icon: CalendarOff },
  { title: "กติกาการจอง", url: "/shop/settings", icon: SlidersHorizontal },
];

export function AppSidebar(props: ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" className="pointer-events-none">
              <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Store className="size-4" />
              </div>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-semibold">หลังร้าน</span>
                <span className="truncate text-xs text-muted-foreground">ระบบจองคิว</span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain label="จัดการร้าน" items={navShop} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
