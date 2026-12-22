"use client";

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { z } from "zod";
import { createServiceSchema, type serviceSchema } from "@booking/shared";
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
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ApiError, errorMessage } from "@/lib/api-client";
import { formatDuration } from "@/lib/format";
import { useCreateService, useUpdateService } from "./queries";

type Service = z.output<typeof serviceSchema>;
type FormIn = z.input<typeof createServiceSchema>;
type FormOut = z.output<typeof createServiceSchema>;

const DURATIONS = [
  15, 20, 30, 45, 60, 75, 90, 120, 150, 180, 240, 300, 360, 480,
];
const durationItems = DURATIONS.map((m) => ({
  value: String(m),
  label: formatDuration(m),
}));

type Props = {
  service?: Service;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function ServiceFormDialog({ service, open, onOpenChange }: Props) {
  const create = useCreateService();
  const update = useUpdateService();

  const form = useForm<FormIn, unknown, FormOut>({
    resolver: zodResolver(createServiceSchema),
    mode: "onSubmit",
    reValidateMode: "onChange",
    defaultValues: service
      ? {
          name: service.name,
          durationMin: service.durationMin,
          price: service.price.replace(/\.00$/, ""),
          status: service.status,
        }
      : { name: "", durationMin: 45, price: "", status: "ACTIVE" },
  });
  const { errors, isSubmitting, dirtyFields } = form.formState;

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      if (service) {
        const patch = Object.fromEntries(
          Object.entries(values).filter(
            ([k]) => dirtyFields[k as keyof FormOut],
          ),
        );
        if (Object.keys(patch).length === 0) return onOpenChange(false);
        await update.mutateAsync({ id: service.id, body: patch });
        toast(`บันทึก "${values.name}" แล้ว`);
      } else {
        await create.mutateAsync(values);
        toast(`เพิ่ม "${values.name}" แล้ว`);
      }
      onOpenChange(false);
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        form.setError(
          "name",
          { message: "มีบริการชื่อนี้อยู่แล้ว" },
          { shouldFocus: true },
        );
      } else {
        form.setError("root", { message: errorMessage(err) });
      }
    }
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
          <DialogHeader>
            <DialogTitle>{service ? "แก้ไขบริการ" : "เพิ่มบริการ"}</DialogTitle>
            <DialogDescription>
              ลูกค้าจะเห็นชื่อ ระยะเวลา และราคานี้ตอนจอง
            </DialogDescription>
          </DialogHeader>

          <TextField
            label="ชื่อบริการ"
            placeholder="เช่น ตัดผมเด็ก"
            error={errors.name?.message}
            {...form.register("name")}
          />

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-2">
              <Label htmlFor="svc-dur">ระยะเวลา</Label>
              <Controller
                control={form.control}
                name="durationMin"
                render={({ field }) => (
                  <Select
                    items={durationItems}
                    value={String(field.value)}
                    onValueChange={(v) => field.onChange(Number(v))}
                  >
                    <SelectTrigger id="svc-dur" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {durationItems.map((d) => (
                        <SelectItem key={d.value} value={d.value}>
                          {d.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
            <Controller
              control={form.control}
              name="price"
              render={({ field, fieldState }) => (
                <TextField
                  label="ราคา (บาท)"
                  inputMode="decimal"
                  autoComplete="off"
                  placeholder="350"
                  error={fieldState.error?.message}
                  name={field.name}
                  ref={field.ref}
                  value={field.value}
                  onBlur={field.onBlur}
                  onChange={(e) => {
                    const v = e.target.value.replace(/[,\s฿]/g, ""); // วาง "฿1,500" มาก็ได้ "1500"
                    if (/^\d{0,8}(\.\d{0,2})?$/.test(v)) field.onChange(v); // ค่าไม่ถูกรูปแบบ จะไม่ถูกรับเข้าไป
                  }}
                />
              )}
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label id="svc-status">สถานะ</Label>
            <Controller
              control={form.control}
              name="status"
              render={({ field }) => (
                <RadioGroup
                  aria-labelledby="svc-status"
                  value={field.value}
                  onValueChange={field.onChange}
                  className="grid grid-cols-2 gap-2"
                >
                  <Label className="flex min-h-11 items-center gap-2 rounded-lg border px-3 has-data-checked:border-primary has-data-checked:bg-accent">
                    <RadioGroupItem value="ACTIVE" /> เปิดให้จอง
                  </Label>
                  <Label className="flex min-h-11 items-center gap-2 rounded-lg border px-3 has-data-checked:border-primary has-data-checked:bg-accent">
                    <RadioGroupItem value="INACTIVE" /> ปิดชั่วคราว
                  </Label>
                </RadioGroup>
              )}
            />
          </div>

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
              {isSubmitting ? "กำลังบันทึก…" : "บันทึก"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
