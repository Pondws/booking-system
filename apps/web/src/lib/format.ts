const DEFAULT_TZ = "Asia/Bangkok";

/** วัน เดือน ปี แบบย่อ ใช้ร่วมกันระหว่าง formatDate กับ formatDay */
const DAY_OPTIONS: Intl.DateTimeFormatOptions = {
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
};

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
export function formatTime(iso: string, tz = DEFAULT_TZ) {
  return fmt(tz, { hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
}

/** 14:00:05 */
export function formatTimeWithSeconds(iso: string, tz = DEFAULT_TZ) {
  return fmt(tz, {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(new Date(iso));
}

/** ศ. 11 ธ.ค. 2569 */
export function formatDate(iso: string, tz = DEFAULT_TZ) {
  return fmt(tz, DAY_OPTIONS).format(new Date(iso));
}

/** วันที่ล้วน "2026-12-31" → "พฤ. 31 ธ.ค. 2569" (อ่านเป็น UTC วันที่จะไม่เลื่อนตาม timezone ของเครื่อง) */
export function formatDay(date: string) {
  return fmt("UTC", DAY_OPTIONS).format(new Date(`${date}T00:00:00Z`));
}

/** "พฤ. 31 ธ.ค. 2569" หรือ "พฤ. 24 ธ.ค. 2569 – ส. 26 ธ.ค. 2569" */
export function formatDayRange(start: string, end: string) {
  return start === end
    ? formatDay(start)
    : `${formatDay(start)} – ${formatDay(end)}`;
}

/** วันนี้ตามเวลาร้าน เช่น "2026-12-22" */
export function todayIn(tz = DEFAULT_TZ) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: tz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

/** จำนวนวันจาก start ถึง end รวมทั้งสองวัน */
export function dayCount(start: string, end: string) {
  return (Date.parse(end) - Date.parse(start)) / 86_400_000 + 1;
}

function bahtFmt(fractionDigits: number) {
  return new Intl.NumberFormat("th-TH", {
    style: "currency",
    currency: "THB",
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: 2,
  });
}

/** "300.00" → ฿300, "180.50" → ฿180.50 (ใช้แสดงผลเท่านั้น ห้ามนำไปคำนวณ) */
export function formatBaht(price: string): string {
  return bahtFmt(price.endsWith(".00") ? 0 : 2).format(Number(price));
}

/** 45 → "45 นาที", 120 → "2 ชั่วโมง", 90 → "1 ชม. 30 นาที" */
export function formatDuration(min: number): string {
  if (min < 60) return `${min} นาที`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m === 0 ? `${h} ชั่วโมง` : `${h} ชม. ${m} นาที`;
}
