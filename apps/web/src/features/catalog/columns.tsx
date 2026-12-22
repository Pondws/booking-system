"use client";

import { ColumnDef } from "@tanstack/react-table";
import type { DataTableFeatures } from "@/components/data-table";
import { z } from "zod";
import { serviceSchema } from "@booking/shared";
import { formatBaht, formatDuration } from "@/lib/format";
import { ServiceStatusMenu } from "./service-status-menu";
import { EditServiceButton } from "./service-dialog-button";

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
      const { id, name, status } = row.original;
      return <ServiceStatusMenu id={id} name={name} status={status} />;
    },
    meta: { className: "w-[20%]" },
  },
  {
    id: "actions",
    header: () => <span className="sr-only">การจัดการ</span>,
    cell: ({ row }) => <EditServiceButton service={row.original} />,
    meta: { className: "w-[5%] text-right" },
  },
];
