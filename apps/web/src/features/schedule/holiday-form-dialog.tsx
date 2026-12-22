"use client";

import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { createHolidaySchema, type CreateHolidayInput } from "@booking/shared";
import { TextField } from "@/components/form/text-field";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { errorMessage, serverIssues } from "@/lib/api-client";
import { formatDay, todayIn } from "@/lib/format";
import { useCreateHoliday } from "./queries";
import { DateRangeField } from "@/components/form/date-range-field";

const FIELDS = ["startDate", "endDate", "note"] as const;

type Props = { open: boolean; onOpenChange: (open: boolean) => void };

export function HolidayFormDialog({ open, onOpenChange }: Props) {
  const create = useCreateHoliday();
  const today = todayIn();

  const form = useForm<CreateHolidayInput>({
    resolver: zodResolver(createHolidaySchema),
    defaultValues: { startDate: "", endDate: "", note: "" },
  });
  const { errors, isSubmitting } = form.formState;
  const [startDate, endDate] = useWatch({
    control: form.control,
    name: ["startDate", "endDate"],
  });

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      const h = await create.mutateAsync(values);
      toast(`เพิ่มวันหยุด ${formatDay(h.startDate)} แล้ว`);
      form.reset();
      onOpenChange(false);
    } catch (error) {
      const issues = serverIssues(error);
      for (const { path, message } of issues) {
        const field = FIELDS.find((f) => f === path);
        form.setError(field ?? "root", { message }, { shouldFocus: true });
      }
      if (issues.length === 0)
        form.setError("root", { message: errorMessage(error) });
    }
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
          <DialogHeader>
            <DialogTitle>เพิ่มวันหยุด</DialogTitle>
            <DialogDescription>
              ลูกค้าจะจองวันที่อยู่ในช่วงนี้ไม่ได้ คิวที่จองไว้แล้วไม่ถูกยกเลิกให้
            </DialogDescription>
          </DialogHeader>

          <DateRangeField
            label="ช่วงวันหยุด"
            placeholder="เลือกวันหยุด"
            value={{ start: startDate, end: endDate }}
            min={today}
            error={
              startDate
                ? (errors.startDate?.message ?? errors.endDate?.message)
                : errors.startDate && "กรุณาเลือกวันหยุด"
            }
            onChange={({ start, end }) => {
              form.setValue("startDate", start, { shouldDirty: true });
              form.setValue("endDate", end, { shouldDirty: true });
              form.clearErrors(["startDate", "endDate"]);
            }}
          />

          <TextField
            label="หมายเหตุ (ไม่บังคับ)"
            placeholder="เช่น หยุดปีใหม่"
            maxLength={200}
            error={errors.note?.message}
            {...form.register("note")}
          />

          {errors.root && (
            <p role="alert" className="text-sm text-destructive">
              {errors.root.message}
            </p>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              ยกเลิก
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "กำลังบันทึก…" : "เพิ่มวันหยุด"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
