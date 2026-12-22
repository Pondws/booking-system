import type { DayPickerProps, Matcher } from "react-day-picker";
import { th } from "react-day-picker/locale";

/**
 * แปลงระหว่าง Date ของ date picker กับวันที่ล้วน "YYYY-MM-DD" ที่ API ใช้
 * ⚠️ ใช้ getFullYear/getMonth/getDate (เวลาของเครื่อง) ห้ามใช้ toISOString()
 * เพราะเที่ยงคืนของไทยคือ 17:00 ของวันก่อนในเวลา UTC วันที่จะถอยไป 1 วัน
 */
export function toDateString(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** "2026-12-31" → Date เที่ยงคืนตามเวลาของเครื่อง (สำหรับแสดงใน date picker) */
export function fromDateString(s: string): Date {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
}

const captionFmt = new Intl.DateTimeFormat("th-TH", {
  month: "long",
  year: "numeric",
});

/** ภาษาไทย + หัวปฏิทินเป็น พ.ศ. ใช้กับ <Calendar> ทุกตัวในแอป */
export const thaiCalendar = {
  locale: th,
  formatters: { formatCaption: (month: Date) => captionFmt.format(month) },
} satisfies Partial<DayPickerProps>;

/** min/max "YYYY-MM-DD" → วันที่กดไม่ได้ */
export function outsideRange(min?: string, max?: string): Matcher[] {
  return [
    ...(min ? [{ before: fromDateString(min) }] : []),
    ...(max ? [{ after: fromDateString(max) }] : []),
  ];
}
