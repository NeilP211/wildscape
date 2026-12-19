/** Small formatting helpers for client display. */

export function formatClock(iso: string | null | undefined, timeZone?: string): string {
  if (!iso) return "--";
  // Naive local times ("2026-06-22T05:45") are shown as-is. Full ISO timestamps
  // with an offset (sunrise-sunset.org answers in UTC) are first converted to
  // the given time zone, so a 14:41Z sunrise reads 7:41 AM in Utah.
  let local = iso;
  if (/(Z|[+-]\d{2}:?\d{2})$/.test(iso) && !Number.isNaN(Date.parse(iso))) {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: timeZone || undefined,
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).formatToParts(Date.parse(iso));
    const part = (type: string) => parts.find((p) => p.type === type)?.value;
    local = `T${part("hour")}:${part("minute")}`;
  }
  const m = /T(\d{2}):(\d{2})/.exec(local);
  if (!m) return "--";
  let h = parseInt(m[1], 10);
  const min = m[2];
  const ampm = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return `${h}:${min} ${ampm}`;
}

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function dayName(dateStr: string): string {
  const d = new Date(`${dateStr}T12:00:00`);
  return DAYS[d.getDay()] ?? "";
}

/** True when dateStr (YYYY-MM-DD) is today in the given time zone. Forecast
 *  days are park-local, so compare against the park's calendar, not UTC. */
export function isToday(dateStr: string, timeZone?: string): boolean {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: timeZone || undefined,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const part = (type: string) => parts.find((p) => p.type === type)?.value;
  return dateStr === `${part("year")}-${part("month")}-${part("day")}`;
}

export function relativeTime(epochMs: number): string {
  const diff = Date.now() - epochMs;
  const mins = Math.round(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.round(hrs / 24);
  return `${days}d ago`;
}

export function relativeFromIso(iso: string): string {
  const t = Date.parse(iso);
  if (Number.isNaN(t)) return "";
  return relativeTime(t);
}

export function formatDayLength(seconds: number | null): string {
  if (!seconds) return "--";
  const h = Math.floor(seconds / 3600);
  const m = Math.round((seconds % 3600) / 60);
  return `${h}h ${m}m`;
}
