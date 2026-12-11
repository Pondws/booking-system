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