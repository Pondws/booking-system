"use client";

import { TextField } from "@/components/form/text-field";
import { Button } from "@/components/ui/button";
import { useShopSettings, useUpdateShopSettings } from "./settings-queries";
import {
  ShopSettings,
  shopSettingSchema,
  UpdateShopSettingInput,
} from "@booking/shared";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ErrorState } from "@/components/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { errorMessage, serverIssues } from "@/lib/api-client";
import { toast } from "sonner";

const FIELDS: {
  name: keyof ShopSettings;
  label: string;
  unit: string;
  hint: string;
}[] = [
  {
    name: "bookAheadDays",
    label: "จองล่วงหน้าได้ไม่เกิน",
    unit: "วัน",
    hint: "1–365 วัน นับจากวันนี้",
  },
  {
    name: "cancelBeforeHours",
    label: "ลูกค้ายกเลิกเองได้ก่อนถึงคิวอย่างน้อย",
    unit: "ชั่วโมง",
    hint: "0 = ยกเลิกได้จนถึงเวลานัด",
  },
  {
    name: "remindBeforeHours",
    label: "ส่งอีเมลเตือนก่อนถึงคิว",
    unit: "ชั่วโมง",
    hint: "0–168 ชั่วโมง (ใช้ตอนมีระบบแจ้งเตือน)",
  },
];

export function SettingsSection() {
  const { data, error, isPending, refetch } = useShopSettings();
  if (error) return <ErrorState error={error} onRetry={() => refetch()} />;
  if (isPending)
    return <Skeleton className="h-72 w-full max-w-md rounded-xl" />;
  return <SettingsForm initial={data} />;
}

function SettingsForm({ initial }: { initial: ShopSettings }) {
  const update = useUpdateShopSettings();
  const form = useForm({
    resolver: zodResolver(shopSettingSchema),
    defaultValues: initial,
  });

  const { errors, isSubmitting, isDirty, dirtyFields } = form.formState;

  const onSubmit = form.handleSubmit(async (values) => {
    const patch: UpdateShopSettingInput = Object.fromEntries(
      FIELDS.filter((f) => dirtyFields[f.name]).map((f) => [
        f.name,
        values[f.name],
      ]),
    );
    try {
      const saved = await update.mutateAsync(patch);
      form.reset(saved);
      toast("บันทึกกติกาการจองแล้ว");
    } catch (error) {
      const issues = serverIssues(error);
      for (const { path, message } of issues) {
        const field = FIELDS.find((f) => f.name === path)?.name;
        form.setError(field ?? "root", { message });
      }
      if (issues.length === 0)
        form.setError("root", { message: errorMessage(error) });
    }
  });

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="flex max-w-md flex-col gap-5 rounded-xl border p-5"
    >
      {FIELDS.map((f) => (
        <div key={f.name} className="flex flex-col gap-1">
          <div className="flex items-end gap-2">
            <div className="flex-1">
              <TextField
                label={f.label}
                type="number"
                inputMode="numeric"
                error={errors[f.name]?.message}
                {...form.register(f.name, { valueAsNumber: true })}
              />
            </div>
            <span className="pb-2 text-sm text-muted-foreground">{f.unit}</span>
          </div>
          <p className="text-xs text-muted-foreground">{f.hint}</p>
        </div>
      ))}

      {errors.root && (
        <p role="alert" className="text-sm text-destructive">
          {errors.root.message}
        </p>
      )}

      <div className="flex gap-2">
        <Button type="submit" disabled={!isDirty || isSubmitting}>
          {isSubmitting ? "กำลังบันทึก…" : "บันทึก"}
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={!isDirty || isSubmitting}
          onClick={() => form.reset()}
        >
          ยกเลิกการแก้ไข
        </Button>
      </div>
    </form>
  );
}
