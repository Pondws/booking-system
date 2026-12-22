"use client";

import { DataTable } from "@/components/data-table";
import { ErrorState } from "@/components/error-state";
import { serviceColumns } from "./columns";
import { useShopServices } from "./queries";

export function ServiceTable() {
  const { data, error, isPending, refetch } = useShopServices();

  if (error) return <ErrorState error={error} onRetry={() => refetch()} />;

  return (
    <DataTable
      columns={serviceColumns}
      data={data}
      getRowId={(s) => s.id}
      isLoading={isPending}
      emptyMessage="ยังไม่มีบริการ"
      className="min-w-140"
    />
  );
}
