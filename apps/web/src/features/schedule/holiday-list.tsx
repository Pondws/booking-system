"use client";

import { useState } from "react";
import { CalendarOff } from "lucide-react";
import { toast } from "sonner";
import type { Holiday } from "@booking/shared";
import { ErrorState } from "@/components/error-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError, errorMessage } from "@/lib/api-client";
import { dayCount, formatDayRange, todayIn } from "@/lib/format";
import { useDeleteHoliday, useShopHolidays } from "./queries";
import { Header } from "@/components/header";
import { AddHolidayButton } from "./holiday-dialog-button";

export function HolidayList() {
  const { data, error, isPending, refetch } = useShopHolidays();
  const [deleting, setDeleting] = useState<Holiday | null>(null);
  const today = todayIn();

  return (
    <div className="flex flex-col gap-5">
      <Header
        title="วันหยุด"
        description="วันที่ร้านปิดทั้งวัน แสดงเฉพาะวันหยุดที่ยังไม่ผ่านไป"
        actions={<AddHolidayButton />}
      />
      {error ? (
        <ErrorState error={error} onRetry={() => refetch()} />
      ) : isPending ? (
        <Skeleton className="h-40 w-full rounded-xl" />
      ) : data.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed p-10 text-center">
          <CalendarOff className="size-6 text-muted-foreground" />
          <p className="font-medium">ยังไม่มีวันหยุดที่จะถึง</p>
          <p className="text-sm text-muted-foreground">ร้านเปิดตามเวลาทำการทุกสัปดาห์</p>
        </div>
      ) : (
        <ul className="divide-y rounded-xl border">
          {data.map((h) => (
            <li key={h.id} className="flex items-center gap-3 p-4">
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium">{formatDayRange(h.startDate, h.endDate)}</span>
                  {h.startDate <= today && <Badge variant="secondary">กำลังหยุด</Badge>}
                </div>
                <p className="truncate text-sm text-muted-foreground">
                  {dayCount(h.startDate, h.endDate)} วัน
                  {h.note ? ` · ${h.note}` : ""}
                </p>
              </div>
              <Button variant="ghost" size="sm" onClick={() => setDeleting(h)}>
                ลบ
              </Button>
            </li>
          ))}
        </ul>
      )}

      <DeleteHolidayDialog holiday={deleting} onClose={() => setDeleting(null)} />
    </div>
  );
}

function DeleteHolidayDialog({
  holiday,
  onClose,
}: {
  holiday: Holiday | null;
  onClose: () => void;
}) {
  const del = useDeleteHoliday();

  async function handleConfirm() {
    if (!holiday) return;
    try {
      await del.mutateAsync(holiday.id);
      toast("ลบวันหยุดแล้ว");
      onClose();
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) {
        toast("วันหยุดนี้ถูกลบไปแล้ว");
        onClose();
        return;
      }
      toast.error(errorMessage(err));
    }
  }

  return (
    <Dialog open={holiday !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>ลบวันหยุดนี้?</DialogTitle>
          <DialogDescription>
            {holiday && formatDayRange(holiday.startDate, holiday.endDate)}{" "}
            จะกลับมาปิดให้จองตามเวลาทำการ
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            ยกเลิก
          </Button>
          <Button variant="destructive" onClick={handleConfirm} disabled={del.isPending}>
            {del.isPending ? "กำลังลบ…" : "ลบวันหยุด"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
