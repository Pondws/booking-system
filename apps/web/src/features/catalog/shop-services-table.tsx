"use client";
import { DataTable } from "@/components/data-table";
import { ErrorState } from "@/components/error-state";
import { shopServiceColumns } from "./columns";
import { useShopServices } from "./queries";

export function ShopServicesTable() {
  const { data, error, isPending, refetch } = useShopServices();

  if (error) return <ErrorState error={error} onRetry={() => refetch()} />;

  return (
    <DataTable
      columns={shopServiceColumns}
      data={data}
      getRowId={(s) => s.id}
      isLoading={isPending}
      emptyMessage="ยังไม่มีบริการ"
      rowClassName={(s) => (s.status === "ACTIVE" ? undefined : "text-muted-foreground")}
      className="min-w-140"
    />
  );
}