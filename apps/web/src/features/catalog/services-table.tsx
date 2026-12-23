"use client";

import { DataTable } from "@/components/data-table";
import { ErrorState } from "@/components/error-state";
import { Header } from "@/components/header";
import { AddServiceButton } from "./service-dialog-button";
import { serviceColumns } from "./columns";
import { useShopServices } from "./queries";

export function ServiceTable() {
  const { data, error, isPending, refetch } = useShopServices();

  return (
    <div className="flex flex-col gap-5">
      <Header
        title="บริการ"
        description="บริการที่มีคิวแล้วลบไม่ได้ ให้ปิดชั่วคราวแทน"
        actions={<AddServiceButton />}
      />
      {error ? (
        <ErrorState error={error} onRetry={() => refetch()} />
      ) : (
        <DataTable
          columns={serviceColumns}
          data={data}
          getRowId={(s) => s.id}
          isLoading={isPending}
          emptyMessage="ยังไม่มีบริการ"
          className="min-w-140"
        />
      )}
    </div>
  );
}
