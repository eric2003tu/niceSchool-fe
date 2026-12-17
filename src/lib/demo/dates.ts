const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

/** Local calendar day as YYYY-MM-DD. (toISOString would give the UTC day.) */
export function toISODate(date: Date): string {
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${m}-${d}`;
}

export function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days, 12);
}

/** "2026-12-15" or a full timestamp becomes "15 Dec 2026", in local time. */
export function formatDate(iso: string): string {
  const day = iso.includes("T") ? toISODate(new Date(iso)) : iso;
  const [y, m, d] = day.split("-").map(Number);
  if (!y || !m || !d) return "Not given";
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

/** "Mon 14 Dec", for short lists of school days. */
export function formatDay(iso: string): string {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  const weekday = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][new Date(y, m - 1, d, 12).getDay()];
  return `${weekday} ${d} ${MONTHS[m - 1]}`;
}

/** Today's weekday, or Monday at the weekend. */
export function currentSchoolDay(now = new Date()): { day: string; isToday: boolean } {
  const index = now.getDay() - 1;
  return index >= 0 && index < 5
    ? { day: WEEKDAYS[index], isToday: true }
    : { day: "Monday", isToday: false };
}
