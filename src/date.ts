export const WEEKDAYS_SHORT = ["周一", "周二", "周三", "周四", "周五", "周六", "周日"];
export const WEEKDAYS_LONG = ["星期一", "星期二", "星期三", "星期四", "星期五", "星期六", "星期日"];

export function pad2(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

export function toISO(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function todayISO(): string {
  return toISO(new Date());
}

/** Parse as local noon to avoid DST / UTC date shift issues. */
export function fromISO(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d, 12, 0, 0, 0);
}

export function isValidISO(iso: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(y, m - 1, d, 12);
  return date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d;
}

export function addDays(iso: string, amount: number): string {
  const d = fromISO(iso);
  d.setDate(d.getDate() + amount);
  return toISO(d);
}

export function daysBetween(from: string, to: string): number {
  const a = fromISO(from).getTime();
  const b = fromISO(to).getTime();
  return Math.round((b - a) / 86400000);
}

/** Monday = 0 ... Sunday = 6 */
export function weekdayIndex(iso: string): number {
  return (fromISO(iso).getDay() + 6) % 7;
}

export function weekStart(iso: string): string {
  return addDays(iso, -weekdayIndex(iso));
}

export function weekEnd(iso: string): string {
  return addDays(weekStart(iso), 6);
}

export function weekDates(iso: string): string[] {
  const start = weekStart(iso);
  return Array.from({ length: 7 }, (_, i) => addDays(start, i));
}

export function isSunday(iso: string): boolean {
  return weekdayIndex(iso) === 6;
}

export function monthKey(iso: string): string {
  return iso.slice(0, 7);
}

export function monthStart(iso: string): string {
  return `${iso.slice(0, 7)}-01`;
}

export function daysInMonth(iso: string): number {
  const [y, m] = iso.split("-").map(Number);
  return new Date(y, m, 0, 12).getDate();
}

export function lastDayOfMonth(iso: string): string {
  const [y, m] = iso.split("-").map(Number);
  return `${y}-${pad2(m)}-${pad2(new Date(y, m, 0, 12).getDate())}`;
}

export function isLastDayOfMonth(iso: string): boolean {
  return iso === lastDayOfMonth(iso);
}

/** Shift month, clamping day to the target month's last day. */
export function shiftMonth(iso: string, amount: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  const target = new Date(y, m - 1 + amount, 1, 12);
  const ty = target.getFullYear();
  const tm = target.getMonth() + 1;
  const last = new Date(ty, tm, 0, 12).getDate();
  return `${ty}-${pad2(tm)}-${pad2(Math.min(d, last))}`;
}

export function formatMonthDay(iso: string): string {
  const [, m, d] = iso.split("-").map(Number);
  return `${m}月${d}日`;
}

export function formatShort(iso: string): string {
  const [, m, d] = iso.split("-").map(Number);
  return `${m}/${d}`;
}

export function formatDot(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return `${y}.${pad2(m)}.${pad2(d)}`;
}

export function formatFullCN(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return `${y}年${m}月${d}日`;
}

export function formatWeekRange(start: string, end: string): string {
  const [sy, sm, sd] = start.split("-").map(Number);
  const [ey, em, ed] = end.split("-").map(Number);
  if (sy === ey) {
    return `${sy}年${sm}月${sd}日 – ${em}月${ed}日`;
  }
  return `${sy}年${sm}月${sd}日 – ${ey}年${em}月${ed}日`;
}

export function formatWeekRangeShort(start: string, end: string): string {
  const [, sm, sd] = start.split("-").map(Number);
  const [, em, ed] = end.split("-").map(Number);
  return `${sm}.${sd} – ${em}.${ed}`;
}

export function formatMonthCN(iso: string): string {
  const [y, m] = iso.split("-").map(Number);
  return `${y}年${m}月`;
}

export function relativeDayLabel(iso: string, today: string): string {
  const diff = daysBetween(today, iso);
  if (diff === 0) return "今天";
  if (diff === 1) return "明天";
  if (diff === -1) return "昨天";
  if (diff === 2) return "后天";
  if (diff === -2) return "前天";
  return diff > 0 ? `${diff}天后` : `${Math.abs(diff)}天前`;
}

export function getMonthGrid(iso: string): Array<string | null> {
  const first = monthStart(iso);
  const offset = weekdayIndex(first);
  const total = daysInMonth(first);
  const cells: Array<string | null> = [];
  for (let i = 0; i < offset; i++) cells.push(null);
  for (let d = 1; d <= total; d++) cells.push(`${first.slice(0, 8)}${pad2(d)}`);
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

/** Inclusive list of ISO dates between from and to. */
export function dateRange(from: string, to: string): string[] {
  const out: string[] = [];
  const count = daysBetween(from, to);
  for (let i = 0; i <= count; i++) out.push(addDays(from, i));
  return out;
}

export function clampISO(iso: string, min: string, max: string): string {
  if (iso < min) return min;
  if (iso > max) return max;
  return iso;
}
