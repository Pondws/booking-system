"use client";

import { useId } from "react";
import { Clock } from "lucide-react";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatMin } from "@/lib/time";

type TimeFieldProps = {
  label: string;
  /** ซ่อน label ไว้ให้ screen reader อ่านอย่างเดียว (เช่น เมื่อหลายช่องเรียงกันในแถวเดียว) */
  hideLabel?: boolean;
  /** นาทีนับจากเที่ยงคืน เช่น 600 = 10:00, null = ยังไม่เลือก */
  value: number | null;
  onChange: (min: number) => void;
  /** ช่วงเวลาที่เลือกได้ (นาที) ค่าเริ่มต้นคือทั้งวัน 00:00–24:00 */
  min?: number;
  max?: number;
  /** ห่างกันทีละกี่นาที */
  step?: number;
  /** ข้อความใต้ช่อง */
  error?: string;
  /** ขอบสีแดงโดยไม่มีข้อความ (เมื่อ error แสดงรวมไว้ที่อื่น เช่น รายวัน) */
  invalid?: boolean;
  placeholder?: string;
  disabled?: boolean;
  id?: string;
};

/** ตัวเลือก min..max ทีละ step + ค่าปัจจุบันที่ไม่ลงสเกล (เช่น 10:07 ที่ตั้งผ่าน API) จะได้ไม่แสดงเป็นช่องว่าง */
function timeOptions(min: number, max: number, step: number, current: number | null) {
  const values = new Set<number>();
  for (let m = Math.ceil(min / step) * step; m <= max; m += step) values.add(m);
  if (current !== null) values.add(current);
  return [...values].sort((a, b) => a - b).map((m) => ({ value: String(m), label: formatMin(m) }));
}

/** เลือกเวลาแบบ 24 ชั่วโมง ค่าเข้าออกเป็นนาที (ตรงกับ API) หน้าตาและ prop เหมือน DateField */
export function TimeField({
  label,
  hideLabel,
  value,
  onChange,
  min = 0,
  max = 1440,
  step = 30,
  error,
  invalid,
  placeholder = "เลือก",
  disabled,
  id,
}: TimeFieldProps) {
  const autoId = useId();
  const triggerId = id ?? autoId;
  const errorId = `${triggerId}-error`;
  const options = timeOptions(min, max, step, value);

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={triggerId} className={hideLabel ? "sr-only" : undefined}>
        {label}
      </Label>
      <Select
        items={options}
        value={value === null ? null : String(value)}
        onValueChange={(v) => v !== null && onChange(Number(v))}
        disabled={disabled}
      >
        <SelectTrigger
          id={triggerId}
          aria-invalid={invalid || !!error}
          aria-describedby={error ? errorId : undefined}
          className="w-32 tabular-nums"
        >
          <span className="flex items-center gap-1.5">
            <Clock className="text-muted-foreground" />
            <SelectValue placeholder={placeholder} />
          </span>
        </SelectTrigger>
        <SelectContent alignItemWithTrigger={false} align="start" className="min-w-0">
          {options.map((o) => (
            <SelectItem key={o.value} value={o.value}>
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {error && (
        <p id={errorId} className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
