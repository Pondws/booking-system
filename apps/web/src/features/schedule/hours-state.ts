import type { ZodError } from "zod";
import type { BusinessHour } from "@booking/shared";
import { WEEKDAYS } from "@/lib/time";

export type Range = { openMin: number | null; closeMin: number | null };
export type Day = { weekday: number; enabled: boolean; ranges: Range[] };

export type Slot = { weekday: number; index: number };
export type DayErrors = { messages: string[]; invalid: Set<string> };
export type FormErrors = { byDay: Map<number, DayErrors>; general: string[] };
type Issue = ZodError["issues"][number];

export const MINUTES_PER_DAY = 1440;
export const DEFAULT_RANGE: Range = { openMin: 480, closeMin: 1020 };
export const NO_ERRORS: FormErrors = { byDay: new Map(), general: [] };

export function toDays(hours: BusinessHour[]): Day[] {
  return WEEKDAYS.map((weekday) => {
    const ranges = hours
      .filter((h) => h.weekday === weekday)
      .map((h) => ({ openMin: h.openMin, closeMin: h.closeMin }));
    return {
      weekday,
      enabled: ranges.length > 0,
      ranges: ranges.length > 0 ? ranges : [DEFAULT_RANGE],
    };
  });
}

export function toHours(days: Day[]): { hours: BusinessHour[]; slots: Slot[] } {
  const hours: BusinessHour[] = [];
  const slots: Slot[] = [];
  for (const d of days) {
    if (!d.enabled) continue;
    d.ranges.forEach((r, index) => {
      hours.push({
        weekday: d.weekday,
        openMin: r.openMin ?? Number.NaN,
        closeMin: r.closeMin ?? Number.NaN,
      });
      slots.push({ weekday: d.weekday, index });
    });
  }
  return { hours, slots };
}

export function nextRange(last: Range | undefined): Range {
  if (last?.closeMin == null) return DEFAULT_RANGE;
  const openMin = last.closeMin + 60;
  if (openMin + 60 > MINUTES_PER_DAY) return { openMin: null, closeMin: null };
  return { openMin, closeMin: openMin + 60 };
}

export function fieldKey(index: number, field: keyof Range) {
  return `${index}-${field}`;
}

export function toFormErrors(issues: Issue[], slots: Slot[]): FormErrors {
  const byDay = new Map<number, DayErrors>();
  const general: string[] = [];

  for (const issue of issues) {
    const [root, k, field] = issue.path;
    const slot = root === "hours" && typeof k === "number" ? slots[k] : undefined;
    if (!slot) {
      general.push(issue.message);
      continue;
    }

    const day = byDay.get(slot.weekday) ?? { messages: [], invalid: new Set<string>() };
    if (field === "openMin" || field === "closeMin") {
      day.invalid.add(fieldKey(slot.index, field));
    }
    if (!day.messages.includes(issue.message)) day.messages.push(issue.message);
    byDay.set(slot.weekday, day);
  }
  return { byDay, general };
}

export function hoursKey(days: Day[]): string {
  return JSON.stringify(toHours(days).hours);
}
