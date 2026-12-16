const DEFAULT_TZ = "Asia/Bangkok";

const cache = new Map<string, Intl.DateTimeFormat>();
function fmt(tz: string, opts: Intl.DateTimeFormatOptions) {
  const key = tz + JSON.stringify(opts);
  let f = cache.get(key);
  if (!f) {
    f = new Intl.DateTimeFormat("th-TH", { timeZone: tz, ...opts });
    cache.set(key, f);
  }
  return f;
}

/** 14:00 */
export const formatTime = (iso: string, tz = DEFAULT_TZ) =>
  fmt(tz, { hour: "2-digit", minute: "2-digit" }).format(new Date(iso));

/** 14:00:05 */
export const formatTimeWithSeconds = (iso: string, tz = DEFAULT_TZ) =>
  fmt(tz, { hour: "2-digit", minute: "2-digit", second: "2-digit" }).format(new Date(iso));

/** ศ. 11 ธ.ค. 2569 */
export const formatDate = (iso: string, tz = DEFAULT_TZ) =>
  fmt(tz, { weekday: "short", day: "numeric", month: "short", year: "numeric" }).format(new Date(iso));

const bahtFmt = (frac: number) =>
  new Intl.NumberFormat("th-TH", { style: "currency", currency: "THB", minimumFractionDigits: frac, maximumFractionDigits: 2 });

/** "300.00" → ฿300, "180.50" → ฿180.50 (ใช้แสดงผลเท่านั้น ห้ามนำไปคำนวณ) */
export function formatBaht(price: string): string {
  return bahtFmt(price.endsWith(".00") ? 0 : 2).format(Number(price));
}

/** 45 → "45 นาที", 120 → "2 ชั่วโมง", 90 → "1 ชม. 30 นาที" */
export function formatDuration(min: number): string {
  if (min < 60) return `${min} นาที`;
  const h = Math.floor(min / 60), m = min % 60;
  return m === 0 ? `${h} ชั่วโมง` : `${h} ชม. ${m} นาที`;
}