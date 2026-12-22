"use client";

import { useId, useState } from "react";
import type { DateRange } from "react-day-picker";
import { CalendarDays } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  fromDateString,
  outsideRange,
  thaiCalendar,
  toDateString,
} from "@/lib/date";
import { dayCount, formatDay, formatDayRange } from "@/lib/format";

/** "YYYY-MM-DD" ทั้งคู่ หรือ "" = ยังไม่เลือก; วันเดียว = start เท่ากับ end */
export type DateRangeValue = { start: string; end: string };

type DateRangeFieldProps = {
  label: string;
  value: DateRangeValue;
  onChange: (value: DateRangeValue) => void;
  min?: string;
  max?: string;
  error?: string;
  placeholder?: string;
  disabled?: boolean;
  id?: string;
};

/**
 * เลือกช่วงวัน: คลิกครั้งแรก = วันแรก (ไม่คลิกต่อ = วันเดียว), คลิกครั้งที่สอง = วันสุดท้าย แล้วปิดเอง
 * ค่าอยู่ที่ผู้เรียกทั้งหมด (controlled) ฟอร์ม reset แล้วช่องนี้ว่างตาม
 */
export function DateRangeField({
  label,
  value,
  onChange,
  min,
  max,
  error,
  placeholder = "เลือกช่วงวัน",
  disabled,
  id,
}: DateRangeFieldProps) {
  const autoId = useId();
  const triggerId = id ?? autoId;
  const errorId = `${triggerId}-error`;
  const [open, setOpen] = useState(false);
  // วันแรกที่คลิกแล้วแต่ยังไม่ได้คลิกวันสุดท้าย (ค่าที่ส่งออกไประหว่างนี้คือวันเดียว)
  const [pending, setPending] = useState<Date | null>(null);

  const selected: DateRange | undefined = pending
    ? { from: pending, to: undefined }
    : value.start
      ? {
          from: fromDateString(value.start),
          to: fromDateString(value.end || value.start),
        }
      : undefined;

  function onSelect(next: DateRange | undefined) {
    if (!next?.from) {
      setPending(null);
      onChange({ start: "", end: "" });
      return;
    }
    const start = toDateString(next.from);
    if (!next.to) {
      setPending(next.from);
      onChange({ start, end: start });
      return;
    }
    setPending(null);
    onChange({ start, end: toDateString(next.to) });
    setOpen(false);
  }

  const text = !value.start
    ? placeholder
    : value.start === value.end
      ? formatDay(value.start)
      : `${formatDayRange(value.start, value.end)} (${dayCount(value.start, value.end)} วัน)`;

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={triggerId}>{label}</Label>
      <Popover
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (!next) setPending(null);
        }}
      >
        <PopoverTrigger
          disabled={disabled}
          render={
            <Button
              id={triggerId}
              type="button"
              variant="outline"
              aria-invalid={!!error}
              aria-describedby={error ? errorId : undefined}
              className={
                value.start
                  ? "justify-start"
                  : "justify-start text-muted-foreground"
              }
            />
          }
        >
          <CalendarDays /> {text}
        </PopoverTrigger>
        <PopoverContent align="start" className="w-auto p-0">
          <Calendar
            {...thaiCalendar}
            mode="range"
            resetOnSelect
            selected={selected}
            onSelect={onSelect}
            defaultMonth={
              selected?.from ?? (min ? fromDateString(min) : undefined)
            }
            disabled={outsideRange(min, max)}
          />
        </PopoverContent>
      </Popover>
      {error && (
        <p id={errorId} className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
