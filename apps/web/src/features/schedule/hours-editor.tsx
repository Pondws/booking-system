"use client";

import { useState, type SubmitEvent } from "react";
import { Plus, X } from "lucide-react";
import { toast } from "sonner";
import { MAX_RANGES_PER_DAY, putHoursSchema, type BusinessHour } from "@booking/shared";
import { ErrorState } from "@/components/error-state";
import { TimeField } from "@/components/form/time-field";
import { Header } from "@/components/header";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { errorMessage } from "@/lib/api-client";
import { WEEKDAY_TH } from "@/lib/time";
import {
  DEFAULT_RANGE,
  MINUTES_PER_DAY,
  NO_ERRORS,
  fieldKey,
  hoursKey,
  nextRange,
  toDays,
  toFormErrors,
  toHours,
  type Day,
  type Range,
} from "./hours-state";
import { usePutShopHours, useShopHours } from "./queries";

const HOURS_TITLE = "เวลาทำการ";
const HOURS_DESCRIPTION = `ลูกค้าจองได้เฉพาะช่วงที่เปิด วันละไม่เกิน ${MAX_RANGES_PER_DAY} ช่วง`;

export function HoursEditor() {
  const { data, error, refetch } = useShopHours();
  if (data) return <HoursForm initial={data.hours} />;
  return (
    <div className="flex flex-col gap-5">
      <Header title={HOURS_TITLE} description={HOURS_DESCRIPTION} />
      {error ? (
        <ErrorState error={error} onRetry={() => refetch()} />
      ) : (
        <Skeleton className="h-96 w-full max-w-2xl rounded-xl" />
      )}
    </div>
  );
}

function HoursForm({ initial }: { initial: BusinessHour[] }) {
  const [days, setDays] = useState(() => toDays(initial));
  const [savedKey, setSavedKey] = useState(() => hoursKey(toDays(initial)));
  const [submitted, setSubmitted] = useState(false);
  const save = usePutShopHours();

  const { hours, slots } = toHours(days);
  const result = putHoursSchema.safeParse({ hours });
  const errors =
    submitted && !result.success ? toFormErrors(result.error.issues, slots) : NO_ERRORS;
  const dirty = JSON.stringify(hours) !== savedKey;
  const changedElsewhere = hoursKey(toDays(initial)) !== savedKey;

  function updateDay(weekday: number, change: (d: Day) => Day) {
    setDays((prev) => prev.map((d) => (d.weekday === weekday ? change(d) : d)));
  }

  function toggleDay(weekday: number, enabled: boolean) {
    updateDay(weekday, (d) => ({
      ...d,
      enabled,
      ranges: enabled && d.ranges.length === 0 ? [DEFAULT_RANGE] : d.ranges,
    }));
  }

  function setRange(weekday: number, index: number, field: keyof Range, value: number) {
    updateDay(weekday, (d) => ({
      ...d,
      ranges: d.ranges.map((r, i) => (i === index ? { ...r, [field]: value } : r)),
    }));
  }

  function addRange(weekday: number) {
    updateDay(weekday, (d) =>
      d.ranges.length >= MAX_RANGES_PER_DAY
        ? d
        : { ...d, ranges: [...d.ranges, nextRange(d.ranges.at(-1))] },
    );
  }

  function removeRange(weekday: number, index: number) {
    updateDay(weekday, (d) => {
      const ranges = d.ranges.filter((_, i) => i !== index);
      return { ...d, ranges, enabled: ranges.length > 0 };
    });
  }

  function resetTo(source: BusinessHour[]) {
    const next = toDays(source);
    setDays(next);
    setSavedKey(hoursKey(next));
    setSubmitted(false);
  }

  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitted(true);
    if (!result.success || save.isPending) return;

    save.mutate(result.data, {
      onSuccess: (saved) => {
        setDays(toDays(saved.hours));
        setSubmitted(false);
        const merged = hours.length - saved.hours.length;
        toast(merged > 0 ? `บันทึกเวลาทำการแล้ว (รวมช่วงที่ต่อกัน ${merged} ช่วง)` : "บันทึกเวลาทำการแล้ว");
      },
      onError: (err) => toast.error(errorMessage(err)),
    });
  }

  function handleCancel() {
    resetTo(initial);
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
      <Header
        title={HOURS_TITLE}
        description={HOURS_DESCRIPTION}
        actions={
          <>
            {dirty && (
              <Button
                type="button"
                variant="outline"
                disabled={save.isPending}
                onClick={handleCancel}
              >
                ยกเลิกการแก้ไข
              </Button>
            )}
            <Button type="submit" disabled={!dirty || save.isPending}>
              {save.isPending ? "กำลังบันทึก…" : "บันทึก"}
            </Button>
          </>
        }
      />

      {changedElsewhere && (
        <p role="status" className="max-w-2xl rounded-lg border bg-muted p-3 text-sm">
          มีการแก้ไขเวลาทำการจากที่อื่น{" "}
          {dirty ? "กดยกเลิกการแก้ไขเพื่อโหลดค่าล่าสุด หรือบันทึกเพื่อแทนที่" : ""}
          {!dirty && (
            <Button type="button" variant="link" className="h-auto p-0" onClick={handleCancel}>
              โหลดค่าล่าสุด
            </Button>
          )}
        </p>
      )}

      {errors.general.map((m) => (
        <p key={m} role="alert" className="text-sm text-destructive">
          {m}
        </p>
      ))}

      <ul className="max-w-2xl divide-y rounded-xl border">
        {days.map((day) => {
          const name = WEEKDAY_TH[day.weekday];
          const dayErrors = day.enabled ? errors.byDay.get(day.weekday) : undefined;
          return (
            <li key={day.weekday} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-start">
              <label className="flex w-36 shrink-0 items-center gap-3 sm:h-9">
                <Switch
                  checked={day.enabled}
                  onCheckedChange={(enabled) => toggleDay(day.weekday, enabled)}
                />
                <span className="font-medium">{name}</span>
              </label>

              <div className="flex flex-1 flex-col gap-2">
                {day.enabled ? (
                  <>
                    {day.ranges.map((r, i) => (
                      <div key={i} className="flex items-center gap-2">
                        <TimeField
                          label={`เวลาเปิด วัน${name} ช่วงที่ ${i + 1}`}
                          hideLabel
                          value={r.openMin}
                          max={MINUTES_PER_DAY - 15}
                          invalid={dayErrors?.invalid.has(fieldKey(i, "openMin"))}
                          onChange={(v) => setRange(day.weekday, i, "openMin", v)}
                        />
                        <span className="text-muted-foreground">–</span>
                        <TimeField
                          label={`เวลาปิด วัน${name} ช่วงที่ ${i + 1}`}
                          hideLabel
                          value={r.closeMin}
                          min={r.openMin != null ? r.openMin + 30 : 30}
                          invalid={dayErrors?.invalid.has(fieldKey(i, "closeMin"))}
                          onChange={(v) => setRange(day.weekday, i, "closeMin", v)}
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          aria-label={`ลบช่วงที่ ${i + 1} วัน${name}`}
                          onClick={() => removeRange(day.weekday, i)}
                        >
                          <X />
                        </Button>
                      </div>
                    ))}
                    {day.ranges.length < MAX_RANGES_PER_DAY && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="self-start"
                        onClick={() => addRange(day.weekday)}
                      >
                        <Plus /> เพิ่มช่วงเวลา
                      </Button>
                    )}
                    {dayErrors?.messages.map((m) => (
                      <p key={m} role="alert" className="text-sm text-destructive">
                        {m}
                      </p>
                    ))}
                  </>
                ) : (
                  <p className="text-sm text-muted-foreground sm:leading-9">ปิดทั้งวัน</p>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </form>
  );
}
