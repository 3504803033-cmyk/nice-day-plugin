import {
  addDays,
  dateRange,
  daysBetween,
  daysInMonth,
  formatMonthCN,
  formatWeekRangeShort,
  formatShort,
  isLastDayOfMonth,
  isSunday,
  lastDayOfMonth,
  monthKey,
  monthStart,
  pad2,
  todayISO,
  weekEnd,
  weekStart,
  weekdayIndex,
  WEEKDAYS_SHORT,
} from "./date";
import { getWeekStudyPlan, WeekStudyPlan } from "./knowledge";
import {
  CHECK_KEYS,
  CheckKey,
  DayData,
  NiceDayData,
  NiceDaySettings,
  PeriodRecord,
  Review,
  WeightEntry,
} from "./types";

export const DEFAULT_PROF_DIR = "02专业学习/03本科+考研/02-儿科学规培";

export const DEFAULT_SETTINGS: NiceDaySettings = {
  autoOpen: true,
  profDir: DEFAULT_PROF_DIR,
};

export const SCHEDULE_PRESETS = ["白班", "夜班", "出夜", "中班", "休息", "旅游"];

export const MOODS = ["开心", "平静", "充实", "期待", "疲惫", "低落"];

export const QUICK_EXERCISES = ["跑步 30 分钟", "力量训练", "快走 40 分钟", "拉伸 10 分钟", "瑜伽", "游泳"];

export function defaultDay(): DayData {
  return {
    schedule: "",
    fitness: { done: false, items: [] },
    cantonese: { done: false, note: "" },
    french: { done: false, note: "" },
    study: { done: false },
    highlight: { done: false, mood: "", text: "" },
    updatedAt: 0,
  };
}

export function defaultReview(): Review {
  return { summary: "", advice: "", updatedAt: 0 };
}

export function defaultData(): NiceDayData {
  return {
    version: 1,
    days: {},
    weights: [],
    periods: [],
    weekly: {},
    monthly: {},
    settings: { ...DEFAULT_SETTINGS },
  };
}

function asString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function asBool(value: unknown): boolean {
  return value === true;
}

function normalizeDay(raw: any): DayData {
  const base = defaultDay();
  if (!raw || typeof raw !== "object") return base;
  base.schedule = asString(raw.schedule);
  base.updatedAt = typeof raw.updatedAt === "number" ? raw.updatedAt : 0;
  if (raw.fitness && typeof raw.fitness === "object") {
    base.fitness.done = asBool(raw.fitness.done);
    const items = Array.isArray(raw.fitness.items) ? raw.fitness.items : [];
    base.fitness.items = items
      .filter((item: any) => item && typeof item === "object" && typeof item.name === "string")
      .map((item: any, index: number) => ({
        id: typeof item.id === "string" && item.id ? item.id : `item-${index}-${Date.now()}`,
        name: item.name.trim(),
        done: asBool(item.done),
      }))
      .filter((item: any) => item.name.length > 0);
  }
  if (raw.cantonese && typeof raw.cantonese === "object") {
    base.cantonese = { done: asBool(raw.cantonese.done), note: asString(raw.cantonese.note) };
  }
  if (raw.french && typeof raw.french === "object") {
    base.french = { done: asBool(raw.french.done), note: asString(raw.french.note) };
  }
  if (raw.study && typeof raw.study === "object") {
    base.study = { done: asBool(raw.study.done) };
  }
  if (raw.highlight && typeof raw.highlight === "object") {
    base.highlight = {
      done: asBool(raw.highlight.done),
      mood: asString(raw.highlight.mood),
      text: asString(raw.highlight.text),
    };
  }
  return base;
}

function normalizeReview(raw: any): Review {
  if (!raw || typeof raw !== "object") return defaultReview();
  return {
    summary: asString(raw.summary),
    advice: asString(raw.advice),
    updatedAt: typeof raw.updatedAt === "number" ? raw.updatedAt : 0,
  };
}

export function normalizeData(raw: any): NiceDayData {
  const data = defaultData();
  if (!raw || typeof raw !== "object") return data;

  if (raw.settings && typeof raw.settings === "object") {
    data.settings = {
      autoOpen: raw.settings.autoOpen !== false,
      profDir:
        typeof raw.settings.profDir === "string" && raw.settings.profDir.trim()
          ? raw.settings.profDir.trim()
          : DEFAULT_PROF_DIR,
    };
  }
  if (raw.lastReminder && typeof raw.lastReminder === "string") data.lastReminder = raw.lastReminder;

  if (raw.days && typeof raw.days === "object") {
    for (const [iso, dayRaw] of Object.entries(raw.days)) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(iso)) data.days[iso] = normalizeDay(dayRaw);
    }
  }
  if (Array.isArray(raw.weights)) {
    const seen = new Map<string, WeightEntry>();
    for (const w of raw.weights) {
      if (!w || typeof w !== "object") continue;
      const date = asString(w.date);
      const kg = Number(w.kg);
      if (/^\d{4}-\d{2}-\d{2}$/.test(date) && Number.isFinite(kg) && kg >= 20 && kg <= 300) {
        seen.set(date, { date, kg: Math.round(kg * 100) / 100 });
      }
    }
    data.weights = Array.from(seen.values()).sort((a, b) => a.date.localeCompare(b.date));
  }
  if (Array.isArray(raw.periods)) {
    for (const p of raw.periods) {
      if (!p || typeof p !== "object") continue;
      const start = asString(p.start);
      const end = asString(p.end);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(start)) continue;
      if (end && (!/^\d{4}-\d{2}-\d{2}$/.test(end) || end < start)) continue;
      data.periods.push({
        id: typeof p.id === "string" && p.id ? p.id : `period-${start}-${Math.random().toString(36).slice(2, 7)}`,
        start,
        end,
        note: asString(p.note),
      });
    }
    data.periods.sort((a, b) => a.start.localeCompare(b.start));
  }
  if (raw.weekly && typeof raw.weekly === "object") {
    for (const [key, review] of Object.entries(raw.weekly)) data.weekly[key] = normalizeReview(review);
  }
  if (raw.monthly && typeof raw.monthly === "object") {
    for (const [key, review] of Object.entries(raw.monthly)) data.monthly[key] = normalizeReview(review);
  }
  return data;
}

export function ensureDay(data: NiceDayData, iso: string): DayData {
  if (!data.days[iso]) data.days[iso] = defaultDay();
  return data.days[iso];
}

export function readDay(data: NiceDayData, iso: string): DayData {
  return data.days[iso] ?? defaultDay();
}

export function isChecked(day: DayData, key: CheckKey): boolean {
  switch (key) {
    case "fitness":
      return day.fitness.done;
    case "cantonese":
      return day.cantonese.done;
    case "french":
      return day.french.done;
    case "study":
      return day.study.done;
    case "highlight":
      return day.highlight.done;
  }
}

export function setChecked(day: DayData, key: CheckKey, value: boolean): void {
  switch (key) {
    case "fitness":
      day.fitness.done = value;
      break;
    case "cantonese":
      day.cantonese.done = value;
      break;
    case "french":
      day.french.done = value;
      break;
    case "study":
      day.study.done = value;
      break;
    case "highlight":
      day.highlight.done = value;
      break;
  }
  day.updatedAt = Date.now();
}

export function completionCount(day: DayData): number {
  return CHECK_KEYS.filter((key) => isChecked(day, key)).length;
}

export function hasReview(review: Review | undefined): boolean {
  return !!review && (review.summary.trim().length > 0 || review.advice.trim().length > 0);
}

export function weekReview(data: NiceDayData, iso: string): Review {
  return data.weekly[weekStart(iso)] ?? defaultReview();
}

export function monthReview(data: NiceDayData, iso: string): Review {
  return data.monthly[monthKey(iso)] ?? defaultReview();
}

export function ensureWeekReview(data: NiceDayData, iso: string): Review {
  const key = weekStart(iso);
  if (!data.weekly[key]) data.weekly[key] = defaultReview();
  return data.weekly[key];
}

export function ensureMonthReview(data: NiceDayData, iso: string): Review {
  const key = monthKey(iso);
  if (!data.monthly[key]) data.monthly[key] = defaultReview();
  return data.monthly[key];
}

/* ------------------------------ Period helpers ----------------------------- */

export function sortedPeriods(periods: PeriodRecord[]): PeriodRecord[] {
  return [...periods].sort((a, b) => a.start.localeCompare(b.start));
}

export function getOngoingPeriod(periods: PeriodRecord[], today: string): PeriodRecord | undefined {
  return sortedPeriods(periods).find((p) => !p.end && p.start <= today);
}

export function periodCovers(period: PeriodRecord, iso: string, today: string): boolean {
  if (iso < period.start) return false;
  const effectiveEnd = period.end || today;
  return iso <= effectiveEnd;
}

export function findPeriodOn(periods: PeriodRecord[], iso: string, today: string): PeriodRecord | undefined {
  return periods.find((p) => periodCovers(p, iso, today));
}

export function periodDayNumber(periods: PeriodRecord[], iso: string, today: string): number {
  const p = findPeriodOn(periods, iso, today);
  return p ? daysBetween(p.start, iso) + 1 : 0;
}

export function periodLength(period: PeriodRecord, today: string): number {
  const end = period.end || today;
  if (end < period.start) return 0;
  return daysBetween(period.start, end) + 1;
}

export interface PeriodStatus {
  ongoing?: PeriodRecord;
  activeDay: number;
  averageCycle: number | null;
  nextDate: string | null;
  daysUntilNext: number | null;
  latestStart: string | null;
  cycleSampleCount: number;
}

export function getPeriodStatus(periods: PeriodRecord[], today: string): PeriodStatus {
  const sorted = sortedPeriods(periods);
  const ongoing = getOngoingPeriod(periods, today);
  const pastStarts = sorted.filter((p) => p.start <= today).map((p) => p.start);

  const intervals: number[] = [];
  for (let i = 1; i < pastStarts.length; i++) {
    const diff = daysBetween(pastStarts[i - 1], pastStarts[i]);
    if (diff >= 15 && diff <= 90) intervals.push(diff);
  }
  const recent = intervals.slice(-6);
  const averageCycle =
    recent.length > 0 ? Math.round(recent.reduce((sum, n) => sum + n, 0) / recent.length) : null;

  const latestStart = pastStarts.length ? pastStarts[pastStarts.length - 1] : null;
  let nextDate: string | null = null;
  let daysUntilNext: number | null = null;
  if (latestStart && averageCycle) {
    nextDate = addDays(latestStart, averageCycle);
    daysUntilNext = daysBetween(today, nextDate);
  }

  return {
    ongoing,
    activeDay: ongoing ? daysBetween(ongoing.start, today) + 1 : 0,
    averageCycle,
    nextDate,
    daysUntilNext,
    latestStart,
    cycleSampleCount: recent.length,
  };
}

export function periodDaysInRange(data: NiceDayData, from: string, to: string, today: string): number {
  let count = 0;
  for (const iso of dateRange(from, to)) {
    if (findPeriodOn(data.periods, iso, today)) count++;
  }
  return count;
}

export function periodOverlaps(
  periods: PeriodRecord[],
  start: string,
  end: string,
  today: string,
): PeriodRecord | undefined {
  const newEnd = end || "9999-12-31";
  return periods.find((p) => {
    const pEnd = p.end || "9999-12-31";
    return start <= pEnd && newEnd >= p.start;
  });
}

/* ------------------------------- Study helpers ----------------------------- */

export function studyPointForDate(iso: string, plan?: WeekStudyPlan): { plan: WeekStudyPlan; pointIndex: number } {
  const weekPlan = plan ?? getWeekStudyPlan(iso);
  return { plan: weekPlan, pointIndex: weekdayIndex(iso) };
}

export function studyDoneCount(data: NiceDayData, plan: WeekStudyPlan): number {
  let done = 0;
  for (let i = 0; i < plan.points.length; i++) {
    const day = readDay(data, addDays(plan.weekStart, i));
    if (day.study.done) done++;
  }
  return done;
}

/* -------------------------------- Statistics ------------------------------- */

export interface RangeCounts {
  fitness: number;
  cantonese: number;
  french: number;
  study: number;
  highlight: number;
}

export interface PeriodStats {
  kind: "week" | "month";
  from: string;
  to: string;
  countedFrom: string;
  countedTo: string;
  totalDays: number;
  counts: RangeCounts;
  totalDone: number;
  totalSlots: number;
  rate: number;
  weightEntries: WeightEntry[];
  weightChange: number | null;
  periodDays: number;
  scheduleCounts: Array<[string, number]>;
  studySystems: string[];
  studyDone: number;
  studyPointsTotal: number;
  highlightDays: number;
}

export function buildPeriodStats(data: NiceDayData, kind: "week" | "month", anchor: string, today = todayISO()): PeriodStats {
  let from: string;
  let to: string;
  if (kind === "week") {
    from = weekStart(anchor);
    to = weekEnd(anchor);
  } else {
    from = monthStart(anchor);
    to = lastDayOfMonth(anchor);
  }

  let countedTo = to;
  if (from <= today && today < to) countedTo = today;
  const totalDays = Math.max(1, daysBetween(from, countedTo) + 1);
  const countedDays = dateRange(from, countedTo);

  const counts: RangeCounts = { fitness: 0, cantonese: 0, french: 0, study: 0, highlight: 0 };
  for (const iso of countedDays) {
    const day = readDay(data, iso);
    for (const key of CHECK_KEYS) {
      if (isChecked(day, key)) counts[key]++;
    }
  }
  const totalDone = CHECK_KEYS.reduce((sum, key) => sum + counts[key], 0);

  const weightEntries = data.weights
    .filter((w) => w.date >= from && w.date <= to)
    .sort((a, b) => a.date.localeCompare(b.date));
  const weightChange =
    weightEntries.length >= 2
      ? Math.round((weightEntries[weightEntries.length - 1].kg - weightEntries[0].kg) * 100) / 100
      : null;

  const periodDays = periodDaysInRange(data, from, to, today);

  const scheduleMap = new Map<string, number>();
  for (const iso of countedDays) {
    const s = readDay(data, iso).schedule.trim();
    if (s) scheduleMap.set(s, (scheduleMap.get(s) ?? 0) + 1);
  }
  const scheduleCounts = Array.from(scheduleMap.entries()).sort((a, b) => b[1] - a[1]);

  const systems: string[] = [];
  let studyDone = 0;
  let studyPointsTotal = 0;
  if (kind === "week") {
    const plan = getWeekStudyPlan(from);
    systems.push(`第${plan.system.chapter}章 ${plan.system.name}`);
    studyPointsTotal = plan.points.length;
    studyDone = studyDoneCount(data, plan);
  } else {
    let cursor = weekStart(from);
    const seen = new Set<string>();
    while (cursor <= to) {
      const plan = getWeekStudyPlan(cursor);
      const label = `第${plan.system.chapter}章 ${plan.system.name}`;
      if (!seen.has(plan.system.id)) {
        seen.add(plan.system.id);
        systems.push(label);
      }
      // count only day-points falling inside this month and counted range
      for (let i = 0; i < plan.points.length; i++) {
        const d = addDays(cursor, i);
        if (d < from || d > to) continue;
        studyPointsTotal++;
        if (d <= countedTo && readDay(data, d).study.done) studyDone++;
      }
      cursor = addDays(cursor, 7);
    }
  }

  return {
    kind,
    from,
    to,
    countedFrom: from,
    countedTo,
    totalDays,
    counts,
    totalDone,
    totalSlots: totalDays * 5,
    rate: Math.round((totalDone / (totalDays * 5)) * 100),
    weightEntries,
    weightChange,
    periodDays,
    scheduleCounts,
    studySystems: systems,
    studyDone,
    studyPointsTotal,
    highlightDays: counts.highlight,
  };
}

export interface MonthOverview {
  key: string;
  month: number;
  from: string;
  to: string;
  isFuture: boolean;
  isCurrent: boolean;
  totalDays: number;
  totalSlots: number;
  totalDone: number;
  rate: number;
  periodDays: number;
  weightCount: number;
  highlightDays: number;
}

export interface YearOverview {
  year: number;
  from: string;
  to: string;
  countedTo: string;
  totalSlots: number;
  totalDone: number;
  rate: number;
  weightCount: number;
  periodDays: number;
  highlightDays: number;
  months: MonthOverview[];
}

export function buildYearOverview(data: NiceDayData, anchor: string, today = todayISO()): YearOverview {
  const year = Number(anchor.slice(0, 4));
  const first = `${year}-01-01`;
  const last = `${year}-12-31`;
  const months: MonthOverview[] = [];
  let totalSlots = 0;
  let totalDone = 0;
  let weightCount = 0;
  let periodDays = 0;
  let highlightDays = 0;
  let countedTo = first;

  for (let month = 1; month <= 12; month++) {
    const from = `${year}-${pad2(month)}-01`;
    const to = lastDayOfMonth(from);
    const isFuture = from > today;
    const isCurrent = monthKey(today) === monthKey(from);
    if (isFuture) {
      months.push({
        key: monthKey(from),
        month,
        from,
        to,
        isFuture: true,
        isCurrent: false,
        totalDays: 0,
        totalSlots: 0,
        totalDone: 0,
        rate: 0,
        periodDays: 0,
        weightCount: 0,
        highlightDays: 0,
      });
      continue;
    }
    const stats = buildPeriodStats(data, "month", from, today);
    months.push({
      key: monthKey(from),
      month,
      from,
      to,
      isFuture: false,
      isCurrent,
      totalDays: stats.totalDays,
      totalSlots: stats.totalSlots,
      totalDone: stats.totalDone,
      rate: stats.rate,
      periodDays: stats.periodDays,
      weightCount: stats.weightEntries.length,
      highlightDays: stats.counts.highlight,
    });
    totalSlots += stats.totalSlots;
    totalDone += stats.totalDone;
    weightCount += stats.weightEntries.length;
    periodDays += stats.periodDays;
    highlightDays += stats.counts.highlight;
    if (stats.countedTo > countedTo) countedTo = stats.countedTo;
  }

  return {
    year,
    from: first,
    to: last,
    countedTo,
    totalSlots,
    totalDone,
    rate: totalSlots > 0 ? Math.round((totalDone / totalSlots) * 100) : 0,
    weightCount,
    periodDays,
    highlightDays,
    months,
  };
}

function countByDayText(count: number, total: number, label: string): string {
  return `${label} ${count}/${total} 天`;
}

export function autoSummaryText(data: NiceDayData, kind: "week" | "month", anchor: string, today = todayISO()): string {
  const stats = buildPeriodStats(data, kind, anchor, today);
  const rangeLabel =
    kind === "week"
      ? `${formatWeekRangeShort(stats.from, stats.to)}，统计至 ${formatShort(stats.countedTo)}，共 ${stats.totalDays} 天`
      : `${formatMonthCN(stats.from)}，统计至 ${formatShort(stats.countedTo)}，共 ${stats.totalDays} 天`;

  const lines: string[] = [];
  lines.push(`${kind === "week" ? "本周" : "本月"}（${rangeLabel}）：`);
  lines.push(
    [
      countByDayText(stats.counts.fitness, stats.totalDays, "健身"),
      countByDayText(stats.counts.cantonese, stats.totalDays, "粤语"),
      countByDayText(stats.counts.french, stats.totalDays, "法语"),
      countByDayText(stats.counts.study, stats.totalDays, "专业学习"),
      countByDayText(stats.counts.highlight, stats.totalDays, "每日亮点"),
    ].join("、") + "。",
  );

  const extra: string[] = [];
  if (stats.weightEntries.length > 0) {
    const first = stats.weightEntries[0].kg.toFixed(1);
    const last = stats.weightEntries[stats.weightEntries.length - 1].kg.toFixed(1);
    if (stats.weightEntries.length >= 2) {
      const delta = stats.weightChange ?? 0;
      const sign = delta > 0 ? "+" : "";
      extra.push(`体重记录 ${stats.weightEntries.length} 次（${first} → ${last} kg，${sign}${delta.toFixed(1)} kg）`);
    } else {
      extra.push(`体重记录 1 次（${last} kg）`);
    }
  } else {
    extra.push("本周暂无体重记录".replace("本周", kind === "week" ? "本周" : "本月"));
  }
  extra.push(stats.periodDays > 0 ? `经期 ${stats.periodDays} 天` : "经期未记录");
  if (stats.scheduleCounts.length > 0) {
    extra.push(
      "排班：" +
        stats.scheduleCounts
          .slice(0, 4)
          .map(([name, count]) => `${name} ${count} 天`)
          .join("、"),
    );
  } else {
    extra.push("排班未填写");
  }
  lines.push(extra.join("；") + "。");

  if (kind === "week") {
    lines.push(`本周专业学习系统：${stats.studySystems[0] ?? "—"}，已完成 ${stats.studyDone}/${stats.studyPointsTotal} 个知识点。`);
  } else {
    lines.push(
      `本月专业学习覆盖：${stats.studySystems.join("、") || "—"}；已完成 ${stats.studyDone}/${stats.studyPointsTotal} 个知识点。`,
    );
  }
  return lines.join("\n");
}

export function weekDue(today: string): boolean {
  return isSunday(today);
}

export function monthDue(today: string): boolean {
  return isLastDayOfMonth(today);
}

export function reviewStatusLabel(review: Review, due: boolean): { text: string; tone: "done" | "due" | "todo" } {
  if (hasReview(review)) return { text: "已总结", tone: "done" };
  if (due) return { text: "今天该总结", tone: "due" };
  return { text: "待总结", tone: "todo" };
}

export function scheduleDaysWord(count: number): string {
  return `${count} 天`;
}

export function weekdayLabel(iso: string): string {
  return WEEKDAYS_SHORT[weekdayIndex(iso)];
}

export function monthNavLabel(iso: string): string {
  return `${Number(iso.slice(5, 7))}月`;
}

export function periodStatusText(status: PeriodStatus, today: string): string {
  if (status.ongoing) return `经期中 · 第 ${status.activeDay} 天`;
  if (status.nextDate && status.daysUntilNext !== null) {
    if (status.daysUntilNext > 0) return `预计 ${formatShort(status.nextDate)} 来经`;
    if (status.daysUntilNext === 0) return "预计今天来经";
    return `预计经期已过 ${Math.abs(status.daysUntilNext)} 天`;
  }
  return "记录经期";
}
