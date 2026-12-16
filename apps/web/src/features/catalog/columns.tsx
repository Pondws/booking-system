"use client";

import { ColumnDef } from "@tanstack/react-table";
import type { DataTableFeatures } from "@/components/data-table";
import { z } from "zod";
import { serviceSchema } from "@booking/shared";
import { Badge } from "@/components/ui/badge";
import { formatBaht, formatDuration } from "@/lib/format";

type Service = z.output<typeof serviceSchema>;

export const shopServiceColumns: ColumnDef<DataTableFeatures, Service>[] = [
  {
    accessorKey: "name",
    header: "ชื่อบริการ",
    meta: { className: "w-[40%] font-medium" },
  },
  {
    accessorKey: "durationMin",
    header: "ระยะเวลา",
    cell: ({ row }) => formatDuration(row.original.durationMin),
    meta: { className: "w-[20%] text-right tabular-nums" },
  },
  {
    accessorKey: "price",
    header: "ราคา",
    cell: ({ row }) => formatBaht(row.original.price),
    meta: { className: "w-[20%] text-right tabular-nums" },
  },
  {
    accessorKey: "status",
    header: "สถานะ",
    cell: ({ row }) => {
      const on = row.original.status === "ACTIVE";
      return <Badge variant={on ? "default" : "secondary"}>{on ? "เปิดให้จอง" : "ปิดชั่วคราว"}</Badge>;
    },
    meta: { className: "w-[20%]" },
  },
];