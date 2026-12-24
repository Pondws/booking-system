import { todayIn } from "./format";

/** ISO: 1 = จันทร์ … 7 = อาทิตย์ (ตรงกับ API) */
export const WEEKDAYS = [1, 2, 3, 4, 5, 6, 7] as const;

export const WEEKDAY_TH: Record<number, string> = {
  1: "จันทร์",
  2: "อังคาร",
  3: "พุธ",
  4: "พฤหัสบดี",
  5: "ศุกร์",
  6: "เสาร์",
  7: "อาทิตย์",
};

/** นาทีนับจากเที่ยงคืน → "HH:mm" เช่น 600 → "10:00", 1440 → "24:00" */
export function formatMin(min: number): string {
  return `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;
}

// (ISO: 1 = จันทร์ … 7 = อาทิตย์)
export function weekdayIn(tz: string) {
  return new Date(todayIn(tz)).getUTCDay() || 7;
}
