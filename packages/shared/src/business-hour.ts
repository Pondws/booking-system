import { z } from "zod";

const WEEKDAY_TH = ["", "จันทร์", "อังคาร", "พุธ", "พฤหัสบดี", "ศุกร์", "เสาร์", "อาทิตย์"];
export const MAX_RANGES_PER_DAY = 3;

export const weekdaySchema = z
  .int({ error: "วันไม่ถูกต้อง" })
  .min(1, { error: "วันไม่ถูกต้อง" })
  .max(7, { error: "วันไม่ถูกต้อง" });

const minuteSchema = z
  .int({ error: "เวลาไม่ถูกต้อง" })
  .min(0, { error: "เวลาต้องอยู่ระหว่าง 00:00–24:00" })
  .max(1440, { error: "เวลาต้องอยู่ระหว่าง 00:00–24:00" });

export const businessHourSchema = z
  .object({
    weekday: weekdaySchema,
    openMin: minuteSchema,
    closeMin: minuteSchema,
  })
  .refine((h) => h.closeMin > h.openMin, {
    error: "เวลาปิดต้องหลังเวลาเปิด",
    path: ["closeMin"],
  });

export type BusinessHour = z.infer<typeof businessHourSchema>;

export function normalizeHours(hours: BusinessHour[]): BusinessHour[] {
  const sorted = [...hours].sort((a, b) => a.weekday - b.weekday || a.openMin - b.openMin);
  const result: BusinessHour[] = [];
  for (const h of sorted) {
    const last = result.at(-1);
    if (last && last.weekday === h.weekday && last.closeMin === h.openMin) {
      last.closeMin = h.closeMin;
    } else {
      result.push({ ...h });
    }
  }
  return result;
}

const hoursListSchema = z
  .array(businessHourSchema)
  .max(50, { error: "ส่งช่วงเวลาได้ไม่เกิน 50 ช่วง" })
  .superRefine((hours, ctx) => {
    for (let weekday = 1; weekday <= 7; weekday++) {
      const sameDay = hours
        .map((h, index) => ({ ...h, index }))
        .filter((h) => h.weekday === weekday)
        .sort((a, b) => a.openMin - b.openMin);

      let rangesAfterMerge = sameDay.length > 0 ? 1 : 0;
      for (let i = 1; i < sameDay.length; i++) {
        const prev = sameDay[i - 1];
        const cur = sameDay[i];
        if (cur.openMin < prev.closeMin) {
          ctx.addIssue({
            code: "custom",
            message: "ช่วงเวลาทับกัน",
            path: [cur.index, "openMin"],
          });
        } else if (cur.openMin > prev.closeMin) {
          rangesAfterMerge++;
        }
      }

      if (rangesAfterMerge > MAX_RANGES_PER_DAY) {
        ctx.addIssue({
          code: "custom",
          message: `วัน${WEEKDAY_TH[weekday]}มีได้ไม่เกิน 3 ช่วง`,
          path: [sameDay[0].index, "weekday"],
        });
      }
    }
  })
  .transform(normalizeHours);

export const putHoursSchema = z.object({ hours: hoursListSchema });

export type PutHoursInput = z.input<typeof putHoursSchema>;
export type PutHours = z.output<typeof putHoursSchema>;

export const publicHoursSchema = z.object({
  timezone: z.string(),
  hours: z.array(businessHourSchema),
});

export type PublicHours = z.infer<typeof publicHoursSchema>;
