"use client";

import { useId, useState } from "react";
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
import { formatDay } from "@/lib/format";

type DateFieldProps = {
  label: string;
  /** "YYYY-MM-DD" หรือ "" = ยังไม่เลือก */
  value: string;
  onChange: (value: string) => void;
  /** วันแรก/วันสุดท้ายที่เลือกได้ "YYYY-MM-DD" */
  min?: string;
  max?: string;
  error?: string;
  placeholder?: string;
  disabled?: boolean;
  id?: string;
};

/** เลือกวันเดียว หน้าตาและ prop เหมือน TextField แต่ค่าเป็น "YYYY-MM-DD" */
export function DateField({
  label,
  value,
  onChange,
  min,
  max,
  error,
  placeholder = "เลือกวันที่",
  disabled,
  id,
}: DateFieldProps) {
  const autoId = useId();
  const triggerId = id ?? autoId;
  const errorId = `${triggerId}-error`;
  const [open, setOpen] = useState(false);

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={triggerId}>{label}</Label>
      <Popover open={open} onOpenChange={setOpen}>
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
                value ? "justify-start" : "justify-start text-muted-foreground"
              }
            />
          }
        >
          <CalendarDays /> {value ? formatDay(value) : placeholder}
        </PopoverTrigger>
        <PopoverContent align="start" className="w-auto p-0">
          <Calendar
            {...thaiCalendar}
            mode="single"
            selected={value ? fromDateString(value) : undefined}
            onSelect={(d) => {
              onChange(d ? toDateString(d) : "");
              setOpen(false);
            }}
            defaultMonth={
              value
                ? fromDateString(value)
                : min
                  ? fromDateString(min)
                  : undefined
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
