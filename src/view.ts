import { ItemView, Notice, WorkspaceLeaf } from "obsidian";
import {
  addDays,
  daysInMonth,
  formatDot,
  formatFullCN,
  formatMonthCN,
  formatMonthDay,
  formatShort,
  formatWeekRange,
  formatWeekRangeShort,
  getMonthGrid,
  isLastDayOfMonth,
  isSunday,
  isValidISO,
  lastDayOfMonth,
  monthKey,
  monthStart,
  pad2,
  shiftMonth,
  todayISO,
  weekDates,
  weekEnd,
  weekStart,
  weekdayIndex,
  WEEKDAYS_LONG,
  WEEKDAYS_SHORT,
} from "./date";
import { getWeekStudyPlan, KnowledgePoint, WeekStudyPlan } from "./knowledge";
import {
  autoSummaryText,
  buildPeriodStats,
  buildYearOverview,
  completionCount,
  ensureDay,
  ensureMonthReview,
  ensureWeekReview,
  findPeriodOn,
  getOngoingPeriod,
  getPeriodStatus,
  hasReview,
  isChecked,
  monthReview,
  MOODS,
  periodCovers,
  periodDaysInRange,
  periodLength,
  periodOverlaps,
  periodStatusText,
  QUICK_EXERCISES,
  readDay,
  reviewStatusLabel,
  SCHEDULE_PRESETS,
  setChecked,
  sortedPeriods,
  studyDoneCount,
  studyPointForDate,
  weekReview,
} from "./store";
import {
  CHECK_KEYS,
  CHECK_LABELS,
  CheckKey,
  DayData,
  PeriodRecord,
  Review,
  ViewMode,
  WeightEntry,
} from "./types";
import { autoGrowTextarea, clampText, debounce, escapeHtml as e, icon, truncate } from "./ui";
import type NiceDayPlugin from "./main";

export const VIEW_TYPE_NICE_DAY = "nice-day-view";

const CHECK_SHORT: Record<CheckKey, string> = {
  fitness: "健",
  cantonese: "粤",
  french: "法",
  study: "专",
  highlight: "亮",
};
const CHECK_ORDER_HINT = "健=健身 · 粤=粤语 · 法=法语 · 专=专业 · 亮=亮点";

export class NiceDayView extends ItemView {
  private plugin: NiceDayPlugin;

  private mode: ViewMode = "day";
  private selectedDate = todayISO();
  private lastToday = todayISO();
  private expanded: Record<string, boolean> = {
    schedule: false,
    weight: false,
    highlight: false,
    period: false,
    weekReview: false,
    monthReview: false,
  };
  private studyMoreOpen = false;
  private openPointDates = new Set<string>();
  private resizeObserver: ResizeObserver | null = null;
  private observedChartEl: HTMLElement | null = null;
  private lastChartWidth = 0;
  private pendingScrollCard: string | null = null;
  private scrollMemory: number | null = null;

  constructor(leaf: WorkspaceLeaf, plugin: NiceDayPlugin) {
    super(leaf);
    this.plugin = plugin;
    this.navigation = false;
  }

  getViewType(): string {
    return VIEW_TYPE_NICE_DAY;
  }

  getDisplayText(): string {
    return "Nice Day";
  }

  getIcon(): string {
    return "calendar-days";
  }

  async onOpen(): Promise<void> {
    this.contentEl.addClass("nice-day-view");
    this.mode = "day";
    this.selectedDate = todayISO();
    this.lastToday = this.selectedDate;
    this.expanded = {
      schedule: false,
      weight: false,
      highlight: false,
      period: false,
      weekReview: false,
      monthReview: false,
    };
    this.openPointDates.clear();
    this.studyMoreOpen = false;

    this.registerDomEvent(this.contentEl, "click", (evt) => this.handleClick(evt));
    this.registerDomEvent(this.contentEl, "input", (evt) => this.handleInput(evt));
    this.registerDomEvent(this.contentEl, "change", (evt) => this.handleChange(evt));
    this.registerDomEvent(this.contentEl, "submit", (evt) => this.handleSubmit(evt));
    this.registerDomEvent(this.contentEl, "keydown", (evt) => this.handleKeydown(evt));
    this.registerInterval(
      window.setInterval(() => {
        const now = todayISO();
        if (now !== this.lastToday) {
          const wasViewingToday = this.selectedDate === this.lastToday;
          this.lastToday = now;
          if (wasViewingToday) {
            this.selectedDate = now;
            this.render(true);
          }
        }
      }, 60000),
    );

    this.render();
  }

  async onClose(): Promise<void> {
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
    this.observedChartEl = null;
    this.contentEl.removeClass("nice-day-view");
    this.contentEl.empty();
  }

  onResize(): void {
    this.redrawChart();
  }

  public refresh(): void {
    this.render(true);
  }

  /* --------------------------------- render -------------------------------- */

  private captureOpenPoints(): void {
    const points = this.contentEl.querySelectorAll<HTMLElement>(".nd-point");
    if (!points.length) return;
    const current = this.contentEl.querySelector<HTMLElement>(".nd-point.is-current");
    if (current && current.dataset.date && current.dataset.date !== this.selectedDate) {
      this.openPointDates.clear();
      this.studyMoreOpen = false;
      return;
    }
    const open = new Set<string>();
    points.forEach((el) => {
      if (el.hasAttribute("open") && el.dataset.date) open.add(el.dataset.date);
    });
    this.openPointDates = open;
    const more = this.contentEl.querySelector<HTMLElement>(".nd-study-more");
    this.studyMoreOpen = !!more && more.hasAttribute("open");
  }

  private render(preserveScroll = false): void {
    this.captureOpenPoints();
    const scrollTop = preserveScroll ? this.contentEl.scrollTop : 0;
    this.contentEl.innerHTML = this.buildHtml();
    this.contentEl.scrollTop = scrollTop;
    this.afterRender(preserveScroll);
  }

  private afterRender(preserveScroll = false): void {
    this.contentEl.querySelectorAll<HTMLTextAreaElement>("textarea.nd-autogrow").forEach((el) => {
      autoGrowTextarea(el);
    });

    window.requestAnimationFrame(() => {
      this.redrawChart();
      if (preserveScroll) this.contentEl.scrollTop = this.scrollMemory ?? this.contentEl.scrollTop;
      if (this.pendingScrollCard) {
        const target = this.pendingScrollCard;
        this.pendingScrollCard = null;
        const el = this.contentEl.querySelector<HTMLElement>(`[data-card="${target}"]`);
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  }

  private buildHtml(): string {
    const today = todayISO();
    this.scrollMemory = this.contentEl.scrollTop;
    let body: string;
    if (this.mode === "week") body = this.buildWeekView(today);
    else if (this.mode === "month") body = this.buildMonthView(today);
    else if (this.mode === "year") body = this.buildYearView(today);
    else body = this.buildDayView(today);

    return `<div class="nd-shell">${this.buildTopbar()}${body}<footer class="nd-footer">Nice Day · 数据仅保存在本地</footer></div>`;
  }

  private buildTopbar(): string {
    const tabs: Array<{ mode: ViewMode; label: string }> = [
      { mode: "day", label: "每日" },
      { mode: "week", label: "周视图" },
      { mode: "month", label: "月视图" },
      { mode: "year", label: "年视图" },
    ];
    return `<header class="nd-topbar">
      <div class="nd-brand">
        <div class="nd-brand-mark">${icon("sun", 22)}</div>
        <div class="nd-brand-text">
          <div class="nd-brand-name">Nice Day</div>
          <div class="nd-brand-sub">把今天，过成好日子</div>
        </div>
      </div>
      <nav class="nd-tabs" aria-label="视图切换">
        ${tabs
          .map(
            (tab) => `<button type="button" class="nd-tab ${this.mode === tab.mode ? "is-active" : ""}" data-action="set-mode" data-mode="${tab.mode}" aria-pressed="${this.mode === tab.mode}">${tab.label}</button>`,
          )
          .join("")}
      </nav>
    </header>`;
  }

  /* --------------------------------- day view ------------------------------- */

  private buildDayView(today: string): string {
    const iso = this.selectedDate;
    const day = readDay(this.plugin.data, iso);
    return `<div class="nd-day">
      ${this.buildHero(iso, today)}
      ${this.buildDueBanner(today)}
      <main class="nd-main">
        ${this.buildFitnessCard(day, iso)}
        <div class="nd-two-col">
          ${this.buildLanguageCard("cantonese", day)}
          ${this.buildLanguageCard("french", day)}
        </div>
        ${this.buildStudyCard(day, iso, today)}
        <div class="nd-section-label"><span>更多记录</span><i></i></div>
        ${this.buildHighlightCard(day)}
        ${this.buildPeriodCard(iso, today)}
        <div class="nd-section-label"><span>复盘与总结</span><i></i></div>
        ${this.buildReviewCard("week", iso, today)}
        ${this.buildReviewCard("month", iso, today)}
      </main>
    </div>`;
  }

  private buildHero(iso: string, today: string): string {
    const [year, month, dom] = iso.split("-").map(Number);
    const weekday = WEEKDAYS_LONG[weekdayIndex(iso)];
    const isToday = iso === today;
    const relative = isToday ? "今天" : this.relativeLabel(iso, today);
    const day = readDay(this.plugin.data, iso);
    const schedule = day.schedule.trim();
    const open = !!this.expanded.schedule;
    const weekDayNumber = weekdayIndex(iso) + 1;

    return `<section class="nd-hero">
      <span class="nd-hero-orb nd-orb-a"></span>
      <span class="nd-hero-orb nd-orb-b"></span>
      <div class="nd-hero-main">
        <div class="nd-hero-date">
          <div class="nd-hero-daynum">${dom}</div>
          <div class="nd-hero-date-text">
            <div class="nd-hero-month">${year}年${month}月 · ${weekday}</div>
            <div class="nd-hero-meta">
              <span class="nd-hero-pill ${isToday ? "is-today" : ""}">${e(relative)}</span>
              <span class="nd-hero-week">本周第 ${weekDayNumber} 天</span>
              <button type="button" class="nd-schedule-chip ${schedule ? "has-value" : ""} ${open ? "is-open" : ""}" data-action="toggle-panel" data-panel="schedule" aria-expanded="${open}" title="点击安排${isToday ? "今日" : "当日"}排班">
                <span class="nd-schedule-label">排班</span>
                <span class="nd-schedule-value" data-schedule-label>${schedule ? e(schedule) : "安排"}</span>
                <span class="nd-schedule-chevron">${icon("chevron-down", 13)}</span>
              </button>
            </div>
          </div>
        </div>
        <div class="nd-hero-controls">
          <div class="nd-hero-nav">
            <button type="button" class="nd-hero-iconbtn" data-action="prev-day" aria-label="前一天" title="前一天">${icon("chevron-left", 18)}</button>
            <button type="button" class="nd-hero-today" data-action="go-today">回到今天</button>
            <button type="button" class="nd-hero-iconbtn" data-action="next-day" aria-label="后一天" title="后一天">${icon("chevron-right", 18)}</button>
          </div>
          <input type="date" class="nd-date-jump" data-field="jump-date" value="${iso}" aria-label="选择日期" />
        </div>
      </div>
      <div class="nd-schedule-editor ${open ? "is-open" : ""}">
        <div class="nd-schedule-presets">
          ${SCHEDULE_PRESETS.map(
            (preset) =>
              `<button type="button" class="nd-sched-preset ${schedule === preset ? "is-active" : ""}" data-action="set-schedule" data-value="${e(preset)}" title="${schedule === preset ? "再次点击取消排班" : `设为${preset}`}">${e(preset)}</button>`,
          ).join("")}
        </div>
      </div>
    </section>`;
  }

  private relativeLabel(iso: string, today: string): string {
    const diff = Math.round((new Date(`${iso}T12:00:00`).getTime() - new Date(`${today}T12:00:00`).getTime()) / 86400000);
    if (diff === 1) return "明天";
    if (diff === -1) return "昨天";
    if (diff === 2) return "后天";
    if (diff === -2) return "前天";
    if (diff > 2) return `${diff}天后`;
    return `${Math.abs(diff)}天前`;
  }

  private buildDueBanner(today: string): string {
    const data = this.plugin.data;
    const weeklyTodo = isSunday(today) && !hasReview(data.weekly[weekStart(today)]);
    const monthlyTodo = isLastDayOfMonth(today) && !hasReview(data.monthly[monthKey(today)]);
    const profSunday = isSunday(today);
    if (!weeklyTodo && !monthlyTodo && !profSunday) return "";

    const buttons: string[] = [];
    const parts: string[] = [];
    if (weeklyTodo) {
      parts.push("今天是周日，回顾一下本周，给下周定个小方向。");
      buttons.push(
        `<button type="button" class="nd-btn nd-btn-primary nd-btn-sm" data-action="open-review" data-kind="week" data-date="${today}">${icon("clipboard", 14)} 写周总结</button>`,
      );
    }
    if (monthlyTodo) {
      parts.push("今天是本月最后一天，写下这个月的状态，也给下月留一点建议。");
      buttons.push(
        `<button type="button" class="nd-btn nd-btn-primary nd-btn-sm" data-action="open-review" data-kind="month" data-date="${today}">${icon("calendar", 14)} 写月总结</button>`,
      );
    }
    if (profSunday) {
      if (!weeklyTodo && !monthlyTodo) parts.push("周日的专业学习已自动汇总为「本周专业总结」，复习一下这 7 个知识点吧。");
      else parts.push("本周专业总结也已生成，记得复习。");
      buttons.push(
        `<button type="button" class="nd-btn nd-btn-soft nd-btn-sm" data-action="open-prof-summary">${icon("book-open", 14)} 去复习</button>`,
      );
    }

    const title = weeklyTodo || monthlyTodo ? "今天有一份小复盘等你" : "周日 · 专业复习时间";
    return `<div class="nd-due-banner">
      <div class="nd-due-icon">${icon("sun", 20)}</div>
      <div class="nd-due-text">
        <strong>${title}</strong>
        <span>${e(parts.join(" "))}</span>
      </div>
      <div class="nd-due-actions">${buttons.join("")}</div>
    </div>`;
  }

  private checkButton(key: CheckKey, done: boolean): string {
    return `<button type="button" class="nd-check" data-action="toggle-check" data-check="${key}" aria-pressed="${done}" aria-label="${done ? "取消完成" : "标记完成"}" title="${done ? "点击取消完成" : "点击完成打卡"}">${icon("check", 18)}</button>`;
  }

  private buildFitnessCard(day: DayData, iso: string): string {
    const done = day.fitness.done;
    const items = day.fitness.items;
    const doneItems = items.filter((item) => item.done).length;
    const weights = [...this.plugin.data.weights].sort((a, b) => a.date.localeCompare(b.date));
    const latest = weights.length ? weights[weights.length - 1] : null;
    const prev = weights.length > 1 ? weights[weights.length - 2] : null;
    const latestDelta = latest && prev ? latest.kg - prev.kg : null;
    const recentWeights = [...weights].reverse().slice(0, 4);
    const weightOpen = !!this.expanded.weight;

    const exerciseList = items.length
      ? `<div class="nd-exercise-list">
          ${items
            .map(
              (item, index) => `<div class="nd-exercise-item ${item.done ? "is-done" : ""}" data-exercise-index="${index}">
                <button type="button" class="nd-item-check" data-action="toggle-exercise" data-index="${index}" aria-pressed="${item.done}" aria-label="${item.done ? "取消完成" : "完成该项目"}">${icon("check", 13)}</button>
                <span class="nd-exercise-name">${e(item.name)}</span>
                <button type="button" class="nd-iconbtn-ghost" data-action="remove-exercise" data-index="${index}" aria-label="删除项目" title="删除项目">${icon("x", 15)}</button>
              </div>`,
            )
            .join("")}
        </div>`
      : `<div class="nd-empty nd-empty-small">
          <span>还没有训练项目，可以自己填写，也可以直接点一个：</span>
          <div class="nd-quick-chips">
            ${QUICK_EXERCISES.map(
              (name) =>
                `<button type="button" class="nd-chip" data-action="quick-exercise" data-name="${e(name)}">${e(name)}</button>`,
            ).join("")}
          </div>
        </div>`;

    const weightSummaryInline = latest
      ? `<span class="nd-weight-inline">最新 <strong>${latest.kg.toFixed(1)} kg</strong>${
          latestDelta !== null
            ? ` · 较上次 <span class="${latestDelta > 0 ? "up" : latestDelta < 0 ? "down" : ""}">${latestDelta > 0 ? "+" : ""}${latestDelta.toFixed(1)} kg</span>`
            : ""
        }</span>`
      : `<span class="nd-weight-inline">记录体重，自动生成折线图</span>`;

    return `<section class="nd-card nd-fitness ${done ? "is-done" : ""}" data-card="fitness">
      <header class="nd-card-head">
        <div class="nd-card-title">
          <span class="nd-card-icon">${icon("pulse", 22)}</span>
          <div class="nd-card-heading"><h2>健身</h2></div>
        </div>
        <div class="nd-card-tools">
          <span class="nd-card-status">${done ? "已完成" : "未打卡"}</span>
          ${this.checkButton("fitness", done)}
        </div>
      </header>
      <div class="nd-card-body">
        <form class="nd-exercise-form" data-form="add-exercise" autocomplete="off">
          <div class="nd-input-wrap">
            ${icon("plus", 18)}
            <input class="nd-exercise-input" type="text" placeholder="添加今天的训练项目，如：跑步 30 分钟" maxlength="60" />
          </div>
          <button type="submit" class="nd-btn nd-btn-primary">添加</button>
        </form>
        ${exerciseList}
        ${items.length ? `<div class="nd-exercise-foot"><span class="nd-exercise-count">${doneItems}/${items.length} 项已完成</span></div>` : ""}

        <div class="nd-weight-block ${weightOpen ? "is-open" : ""}">
          <button type="button" class="nd-weight-toggle" data-action="toggle-panel" data-panel="weight" aria-expanded="${weightOpen}">
            <span class="nd-weight-toggle-left">
              <span class="nd-mini-icon">${icon("scale", 16)}</span>
              <span class="nd-weight-toggle-title">体重记录</span>
              ${weightSummaryInline}
            </span>
            <span class="nd-weight-toggle-right">
              ${weights.length ? `<span class="nd-weight-total">${weights.length} 条</span>` : ""}
              <span class="nd-chevron">${icon("chevron-down", 16)}</span>
            </span>
          </button>
          <div class="nd-weight-body">
            <form class="nd-weight-form" data-form="add-weight" autocomplete="off">
              <label class="nd-field nd-field-date">
                <span>日期</span>
                <input class="nd-weight-date" type="date" value="${iso}" required />
              </label>
              <label class="nd-field nd-field-kg">
                <span>体重 (kg)</span>
                <input class="nd-weight-kg" type="number" step="0.1" min="20" max="300" inputmode="decimal" placeholder="如 52.3" required />
              </label>
              <button type="submit" class="nd-btn nd-btn-soft">记录</button>
            </form>
            <div class="nd-chart" data-chart></div>
            ${
              weights.length > 14
                ? `<div class="nd-chart-caption">${icon("chart", 13)} 折线图显示最近 14 条记录（共 ${weights.length} 条）</div>`
                : weights.length > 1
                  ? `<div class="nd-chart-caption">${icon("chart", 13)} 最近 14 次体重变化</div>`
                  : ""
            }
            ${
              recentWeights.length
                ? `<div class="nd-weight-history">
                    <div class="nd-weight-history-label">最近记录</div>
                    ${recentWeights
                      .map(
                        (w) => `<div class="nd-weight-row">
                          <span class="nd-weight-row-date">${formatDot(w.date)}</span>
                          <strong>${w.kg.toFixed(1)} kg</strong>
                          <button type="button" class="nd-iconbtn-ghost" data-action="delete-weight" data-date="${w.date}" aria-label="删除 ${formatDot(w.date)} 的体重记录" title="删除这条记录">${icon("x", 14)}</button>
                        </div>`,
                      )
                      .join("")}
                  </div>`
                : ""
            }
          </div>
        </div>
      </div>
    </section>`;
  }

  private buildLanguageCard(kind: "cantonese" | "french", day: DayData): string {
    const isCanto = kind === "cantonese";
    const data = day[kind];
    const title = isCanto ? "粤语学习" : "法语学习";
    const placeholder = isCanto
      ? "今天学了什么？例如：跟读 10 分钟 / 学了 5 个新词 / 看了一集港剧…"
      : "今天学了什么？例如：背了 10 个单词 / 听力 15 分钟 / 跟读一句法语…";
    return `<section class="nd-card nd-language ${data.done ? "is-done" : ""}" data-card="${kind}">
      <header class="nd-card-head">
        <div class="nd-card-title">
          <span class="nd-card-icon">${icon("languages", 22)}</span>
          <div class="nd-card-heading"><h2>${title}</h2></div>
        </div>
        <div class="nd-card-tools">
          <span class="nd-card-status">${data.done ? "已完成" : "未打卡"}</span>
          ${this.checkButton(kind, data.done)}
        </div>
      </header>
      <div class="nd-card-body">
        <textarea class="nd-textarea nd-autogrow" data-field="${kind}-note" rows="3" placeholder="${e(placeholder)}">${e(data.note)}</textarea>
      </div>
    </section>`;
  }

  private buildStudyCard(day: DayData, iso: string, today: string): string {
    const plan = getWeekStudyPlan(iso);
    const pointIndex = weekdayIndex(iso);
    const doneCount = studyDoneCount(this.plugin.data, plan);
    const isReviewDay = isSunday(iso);
    const system = plan.system;
    const progress = plan.points.length ? Math.round((doneCount / plan.points.length) * 100) : 0;

    const pointHtml = (pointIndexValue: number, isCurrent: boolean, forceOpen: boolean): string => {
      const point = plan.points[pointIndexValue];
      const date = addDays(plan.weekStart, pointIndexValue);
      const pDay = readDay(this.plugin.data, date);
      const pointDone = pDay.study.done;
      const isFuture = date > today;
      const open = forceOpen || this.openPointDates.has(date);
      return `<details class="nd-point ${isCurrent ? "is-current" : ""} ${pointDone ? "is-done" : ""} ${isFuture ? "is-future" : ""}" data-date="${date}" ${open ? "open" : ""}>
        <summary class="nd-point-summary">
          <span class="nd-point-day">${WEEKDAYS_SHORT[pointIndexValue]}<em>${formatShort(date)}</em></span>
          <span class="nd-point-main">
            <span class="nd-point-title">${e(point.title)}</span>
            ${isCurrent ? `<span class="nd-point-badge">${isReviewDay ? "今日复习" : "今日知识点"}</span>` : ""}
          </span>
          <span class="nd-point-state">${pointDone ? "已学" : "待学"}</span>
          <span class="nd-point-chevron">${icon("chevron-down", 16)}</span>
        </summary>
        <div class="nd-point-body">
          <p>${e(point.summary)}</p>
          <div class="nd-point-actions">
            <button type="button" class="nd-link-btn" data-action="open-source" data-file="${e(system.file)}" data-heading="${e(point.heading)}">${icon("book-open", 15)} 查看原文 <span class="nd-link-arrow">${icon("arrow-right", 13)}</span></button>
            <button type="button" class="nd-point-toggle ${pointDone ? "is-done" : ""}" data-action="toggle-study-day" data-date="${date}">${pointDone ? `${icon("check", 14)} 已学习` : "标记已学习"}</button>
          </div>
        </div>
      </details>`;
    };

    const todayHtml = pointHtml(pointIndex, true, true);
    const otherIndexes = plan.points.map((_, index) => index).filter((index) => index !== pointIndex);
    const otherEntries = otherIndexes.map((index) => ({
      index,
      date: addDays(plan.weekStart, index),
      done: readDay(this.plugin.data, addDays(plan.weekStart, index)).study.done,
    }));
    const otherDone = otherEntries.filter((entry) => entry.done).length;

    const reviewBanner = `<div class="nd-study-review-banner">
      <div class="nd-review-badge">${icon("sparkles", 18)}</div>
      <div>
        <strong>${iso === today ? "今天是周日，本周专业总结已生成" : "周日复习 · 本周专业总结已生成"}</strong>
        <p>逐条复习「${e(system.name)}」的 7 个知识点，没掌握的再回原文看一眼，然后逐项勾选。</p>
      </div>
    </div>`;

    const pointsArea = isReviewDay
      ? `<div class="nd-points">${plan.points.map((_, index) => pointHtml(index, index === pointIndex, true)).join("")}</div>`
      : `${todayHtml}
        <details class="nd-study-more" data-today="${iso}" ${this.studyMoreOpen ? "open" : ""}>
          <summary class="nd-study-more-summary">
            <span class="nd-study-more-title">${icon("layers", 15)}<span>本周其余 ${otherIndexes.length} 个知识点</span></span>
            <span class="nd-study-more-meta">
              <span class="nd-study-more-done">已学 ${otherDone}/${otherIndexes.length}</span>
              <span class="nd-study-more-chevron">${icon("chevron-down", 16)}</span>
            </span>
          </summary>
          <div class="nd-points nd-points-other">${otherIndexes.map((index) => pointHtml(index, false, false)).join("")}</div>
        </details>`;

    return `<section class="nd-card nd-study ${day.study.done ? "is-done" : ""}" data-card="study">
      <header class="nd-card-head">
        <div class="nd-card-title">
          <span class="nd-card-icon">${icon("book-open", 22)}</span>
          <div class="nd-card-heading"><h2>专业学习</h2></div>
        </div>
        <div class="nd-card-tools">
          <span class="nd-card-status">${day.study.done ? "已完成" : "未打卡"}</span>
          ${this.checkButton("study", day.study.done)}
        </div>
      </header>
      <div class="nd-card-body">
        <div class="nd-study-top">
          <div class="nd-system-badge">${icon("layers", 15)}<span>本周系统 · 第${system.chapter}章 ${e(system.name)}</span></div>
          <div class="nd-study-progress-wrap">
            <span class="nd-study-progress">已学 ${doneCount}/${plan.points.length}</span>
            <span class="nd-progress-bar"><i style="width:${progress}%"></i></span>
          </div>
        </div>
        <div class="nd-study-sub">
          <span>${isReviewDay ? "周日复习 · 本周专业总结" : "每天一个知识点 · 周日汇总复习"}</span>
          <span class="nd-study-range">${formatWeekRangeShort(plan.weekStart, addDays(plan.weekStart, 6))}</span>
        </div>
        ${isReviewDay ? reviewBanner : ""}
        ${pointsArea}
        <div class="nd-study-foot">${icon("info", 14)} 每周一换一个系统 · 点击「查看原文」可跳转到规培笔记对应章节</div>
      </div>
    </section>`;
  }

  private highlightPreview(day: DayData): string {
    const bits = [day.highlight.mood, truncate(day.highlight.text, 24)].filter(Boolean);
    return bits.length ? bits.join(" · ") : "记录今天的心情与小确幸";
  }

  private buildHighlightCard(day: DayData): string {
    const open = !!this.expanded.highlight;
    const done = day.highlight.done;
    return `<section class="nd-card nd-collapsible nd-highlight ${done ? "is-done" : ""} ${open ? "is-open" : ""}" data-card="highlight">
      <div class="nd-card-head nd-clickable" data-action="toggle-panel" data-panel="highlight" role="button" tabindex="0" aria-expanded="${open}">
        <div class="nd-card-title">
          <span class="nd-card-icon">${icon("sparkles", 22)}</span>
          <div class="nd-card-heading"><h2>每日亮点</h2></div>
        </div>
        <span class="nd-card-preview">${e(this.highlightPreview(day))}</span>
        <div class="nd-card-tools">
          <span class="nd-card-status">${done ? "已完成" : "未打卡"}</span>
          ${this.checkButton("highlight", done)}
          <span class="nd-chevron">${icon("chevron-down", 18)}</span>
        </div>
      </div>
      <div class="nd-collapse-body">
        <div class="nd-card-body">
          <div class="nd-mood-row">
            <span class="nd-field-label">今天的心情</span>
            <div class="nd-moods">
              ${MOODS.map(
                (mood) =>
                  `<button type="button" class="nd-mood ${day.highlight.mood === mood ? "is-active" : ""}" data-action="set-mood" data-mood="${e(mood)}">${e(mood)}</button>`,
              ).join("")}
            </div>
          </div>
          <textarea class="nd-textarea nd-autogrow" data-field="highlight-text" rows="4" placeholder="今天有什么值得记住的小事？写几句心情和感受…">${e(day.highlight.text)}</textarea>
        </div>
      </div>
    </section>`;
  }

  private buildPeriodCard(iso: string, today: string): string {
    const data = this.plugin.data;
    const open = !!this.expanded.period;
    const status = getPeriodStatus(data.periods, today);
    const currentText = status.ongoing ? `经期中 · 第 ${status.activeDay} 天` : data.periods.length ? periodStatusText(status, today) : "还没有记录";
    const history = [...sortedPeriods(data.periods)].reverse();
    const latest = history[0];

    const rows = history.length
      ? history
          .map((p) => {
            let lengthText: string;
            if (p.end) lengthText = `共 ${periodLength(p, today)} 天`;
            else if (p.start <= today) lengthText = `第 ${Math.max(1, (new Date(`${today}T12:00:00`).getTime() - new Date(`${p.start}T12:00:00`).getTime()) / 86400000 + 1)} 天 · 进行中`;
            else lengthText = "待开始";
            return `<div class="nd-period-row">
              <span class="nd-period-dot"></span>
              <div class="nd-period-info">
                <strong>${formatDot(p.start)} – ${p.end ? formatDot(p.end) : "进行中"}</strong>
                <span>${lengthText}${p.note ? ` · ${e(p.note)}` : ""}</span>
              </div>
              <button type="button" class="nd-iconbtn-ghost" data-action="delete-period" data-id="${e(p.id)}" aria-label="删除这条经期记录" title="删除这条记录">${icon("trash", 15)}</button>
            </div>`;
          })
          .join("")
      : `<div class="nd-empty nd-empty-small">还没有经期记录。可以在经期开始时点「今天开始」，或手动添加一条过去的记录。</div>`;

    return `<section class="nd-card nd-collapsible nd-period ${open ? "is-open" : ""}" data-card="period">
      <div class="nd-card-head nd-clickable" data-action="toggle-panel" data-panel="period" role="button" tabindex="0" aria-expanded="${open}">
        <div class="nd-card-title">
          <span class="nd-card-icon nd-icon-rose">${icon("heart", 22)}</span>
          <div class="nd-card-heading"><h2>经期记录</h2></div>
        </div>
        <span class="nd-card-preview">${e(currentText)}</span>
        <div class="nd-card-tools">
          <span class="nd-chevron">${icon("chevron-down", 18)}</span>
        </div>
      </div>
      <div class="nd-collapse-body">
        <div class="nd-card-body">
          <div class="nd-period-top">
            <div class="nd-period-status">
              <span class="nd-period-status-icon ${status.ongoing ? "is-active" : ""}">${icon("heart", 20)}</span>
              <div>
                <strong>${status.ongoing ? `经期中 · 第 ${status.activeDay} 天` : "当前不在经期"}</strong>
                <p>${status.averageCycle ? `平均周期约 ${status.averageCycle} 天 · 预计下次 ${status.nextDate ? formatMonthDay(status.nextDate) : "—"}` : "记录 2 次以上，可以估算平均周期和下次日期"}</p>
              </div>
            </div>
            <div class="nd-period-actions">
              ${
                status.ongoing
                  ? `<button type="button" class="nd-btn nd-btn-rose" data-action="end-period">今天结束</button>`
                  : `<button type="button" class="nd-btn nd-btn-primary" data-action="start-period">今天开始</button>`
              }
            </div>
          </div>
          <div class="nd-period-summary">
            <div><span>最近一次开始</span><strong>${latest ? formatMonthDay(latest.start) : "—"}</strong></div>
            <div><span>平均周期</span><strong>${status.averageCycle ? `${status.averageCycle} 天` : "—"}</strong></div>
            <div><span>预计下次</span><strong>${status.nextDate ? formatMonthDay(status.nextDate) : "—"}</strong></div>
          </div>
          <div class="nd-period-history">
            <h4>经期记录</h4>
            ${rows}
          </div>
          <details class="nd-period-add">
            <summary>${icon("plus", 15)} 手动添加一条记录</summary>
            <form class="nd-period-form" data-form="add-period" autocomplete="off">
              <label class="nd-field"><span>开始日期</span><input class="nd-period-start" type="date" value="${iso}" required /></label>
              <label class="nd-field"><span>结束日期（可留空）</span><input class="nd-period-end" type="date" /></label>
              <label class="nd-field nd-field-grow"><span>备注</span><input class="nd-period-note" type="text" maxlength="40" placeholder="如：量多 / 痛经 / 服药" /></label>
              <button type="submit" class="nd-btn nd-btn-soft">保存</button>
            </form>
          </details>
        </div>
      </div>
    </section>`;
  }

  private buildReviewCard(kind: "week" | "month", iso: string, today: string): string {
    const data = this.plugin.data;
    const cardId = kind === "week" ? "weekReview" : "monthReview";
    const open = !!this.expanded[cardId];
    const review = kind === "week" ? weekReview(data, iso) : monthReview(data, iso);
    const due = kind === "week" ? weekEnd(iso) === today : lastDayOfMonth(iso) === today;
    const status = reviewStatusLabel(review, due);
    const filled = hasReview(review);
    const stats = buildPeriodStats(data, kind, iso, today);
    const rangeShort = kind === "week" ? formatWeekRangeShort(weekStart(iso), weekEnd(iso)) : formatMonthCN(iso);
    const plan = getWeekStudyPlan(iso);

    const tiles = CHECK_KEYS.map((key) => {
      const count = stats.counts[key];
      const pct = stats.totalDays ? Math.round((count / stats.totalDays) * 100) : 0;
      return `<div class="nd-stat-tile">
        <div class="nd-stat-top"><span>${CHECK_LABELS[key]}</span><strong>${count}<em>/${stats.totalDays}</em></strong></div>
        <div class="nd-stat-bar"><i style="width:${pct}%"></i></div>
      </div>`;
    }).join("");

    const scheduleLine = stats.scheduleCounts.length
      ? stats.scheduleCounts
          .slice(0, 4)
          .map(([name, count]) => `${e(name)} ${count} 天`)
          .join(" / ")
      : "未填写";

    const rangeDesc =
      kind === "week"
        ? `${formatWeekRange(weekStart(iso), weekEnd(iso))} · 本周专业系统：第${plan.system.chapter}章 ${e(plan.system.name)}`
        : `${formatMonthCN(iso)} · 共 ${daysInMonth(iso)} 天 · 覆盖 ${stats.studySystems.length} 个专业系统`;

    return `<section class="nd-card nd-collapsible nd-review ${filled ? "is-filled" : ""} ${open ? "is-open" : ""}" data-card="${cardId}">
      <div class="nd-card-head nd-clickable" data-action="toggle-panel" data-panel="${cardId}" role="button" tabindex="0" aria-expanded="${open}">
        <div class="nd-card-title">
          <span class="nd-card-icon">${icon(kind === "week" ? "clipboard" : "calendar", 22)}</span>
          <div class="nd-card-heading"><h2>${kind === "week" ? "本周总结" : "本月总结"}</h2></div>
        </div>
        <span class="nd-card-preview">${e(rangeShort)}</span>
        <div class="nd-card-tools">
          <span class="nd-status-pill tone-${status.tone}">${status.text}</span>
          <span class="nd-chevron">${icon("chevron-down", 18)}</span>
        </div>
      </div>
      <div class="nd-collapse-body">
        <div class="nd-card-body">
          ${
            due
              ? `<div class="nd-review-due">${icon("sun", 15)} 今天是${kind === "week" ? "周日" : "本月最后一天"}，写下总结，再给${kind === "week" ? "下周" : "下月"}一个小方向。</div>`
              : ""
          }
          <div class="nd-review-head">
            <div>
              <h3>${kind === "week" ? "本周回顾" : "本月回顾"}</h3>
              <p>${rangeDesc}</p>
            </div>
            <button type="button" class="nd-btn nd-btn-soft nd-btn-sm" data-action="autofill-review" data-kind="${kind}">${icon("sparkles", 14)} 生成数据小结</button>
          </div>
          <div class="nd-stats-grid">${tiles}</div>
          <div class="nd-stat-summary">
            <span>${icon("heart", 14)} 经期 ${stats.periodDays} 天</span>
            <span>${icon("scale", 14)} 体重 ${stats.weightEntries.length ? `${stats.weightEntries.length} 次` : "暂无"}</span>
            <span>${icon("clock", 14)} 排班：${scheduleLine}</span>
          </div>
          <div class="nd-review-field">
            <label>${kind === "week" ? "活动和状态" : "本月活动和状态"}</label>
            <textarea class="nd-textarea nd-autogrow" data-field="${kind}-summary" rows="4" placeholder="${
              kind === "week"
                ? "这一周完成了哪些事？身体和精神状态怎么样？有什么值得记住的瞬间？"
                : "这个月完成了哪些事？状态起伏如何？有哪些值得记住的亮点？"
            }">${e(review.summary)}</textarea>
          </div>
          <div class="nd-review-field">
            <label>${kind === "week" ? "给下周的建议" : "给下月的建议"}</label>
            <textarea class="nd-textarea nd-autogrow" data-field="${kind}-advice" rows="3" placeholder="${
              kind === "week"
                ? "下一周想保持什么、调整什么？写 1～3 件具体的小事。"
                : "下个月想保持什么、调整什么？写 1～3 个具体的小目标。"
            }">${e(review.advice)}</textarea>
          </div>
        </div>
      </div>
    </section>`;
  }

  /* -------------------------------- week view ------------------------------- */

  private buildWeekView(today: string): string {
    const data = this.plugin.data;
    const start = weekStart(this.selectedDate);
    const end = weekEnd(this.selectedDate);
    const dates = weekDates(this.selectedDate);
    const plan = getWeekStudyPlan(start);
    const stats = buildPeriodStats(data, "week", start, today);
    const review = data.weekly[start];
    const filled = hasReview(review);
    const isCurrentWeek = today >= start && today <= end;

    const dayCards = dates
      .map((iso, index) => {
        const day = readDay(data, iso);
        const isToday = iso === today;
        const isFuture = iso > today;
        const periodDay = findPeriodOn(data.periods, iso, today)
          ? Math.round((new Date(`${iso}T12:00:00`).getTime() - new Date(`${findPeriodOn(data.periods, iso, today)!.start}T12:00:00`).getTime()) / 86400000) + 1
          : 0;
        const weight = data.weights.find((w) => w.date === iso);
        const fullQuote = day.highlight.text.trim();
        const quote = truncate(fullQuote, 38);
        const schedule = day.schedule.trim();
        const tooltip = [schedule ? `排班：${schedule}` : "未排班", fullQuote ? `亮点：${fullQuote}` : ""].filter(Boolean).join(" · ");
        return `<button type="button" class="nd-week-card ${isToday ? "is-today" : ""} ${isFuture ? "is-future" : ""} ${periodDay > 0 ? "is-period" : ""}" data-action="open-day" data-date="${iso}" title="${e(tooltip || "点击查看当天")}">
          <span class="nd-week-card-head">
            <span class="nd-week-name">${WEEKDAYS_SHORT[index]}</span>
            <span class="nd-week-date">${formatShort(iso)}</span>
            ${isToday ? `<span class="nd-today-badge"><span class="nd-today-full">今天</span><span class="nd-today-short">今</span></span>` : ""}
          </span>
          <span class="nd-week-schedule ${schedule ? "" : "is-empty"}">${schedule ? e(schedule) : `<span class="nd-week-sched-full">未排班</span><span class="nd-week-sched-short">—</span>`}</span>
          <span class="nd-week-checks">
            ${CHECK_KEYS.map((key) => {
              const done = isChecked(day, key);
              return `<span class="nd-week-check ${done ? "is-done" : ""}" title="${CHECK_LABELS[key]}${done ? "：已完成" : "：未完成"}"><span class="nd-week-check-dot">${done ? icon("check", 11) : ""}</span><span class="nd-week-check-label">${CHECK_LABELS[key]}</span><span class="nd-week-check-short">${CHECK_SHORT[key]}</span></span>`;
            }).join("")}
          </span>
          ${
            periodDay > 0 || weight
              ? `<span class="nd-week-tags">
                  ${periodDay > 0 ? `<span class="nd-week-tag is-period" title="经期第 ${periodDay} 天">${icon("heart", 12)}<span class="nd-week-tag-full">经期第 ${periodDay} 天</span><span class="nd-week-tag-short">经${periodDay}</span></span>` : ""}
                  ${weight ? `<span class="nd-week-tag" title="${weight.kg.toFixed(1)} kg">${icon("scale", 12)}<span class="nd-week-tag-full">${weight.kg.toFixed(1)} kg</span><span class="nd-week-tag-short">${weight.kg.toFixed(1)}</span></span>` : ""}
                </span>`
              : ""
          }
          <span class="nd-week-quote">${quote ? `“${e(quote)}”` : `<em>写下今日亮点</em>`}</span>
          <span class="nd-week-more"><span class="nd-week-more-label">查看当天</span>${icon("arrow-right", 13)}</span>
        </button>`;
      })
      .join("");

    const reviewPreview = filled
      ? `<div class="nd-preview-columns">
          <div><h4>活动和状态</h4><p>${review!.summary.trim() ? e(review!.summary).replace(/\n/g, "<br>") : "—"}</p></div>
          <div><h4>给下周的建议</h4><p>${review!.advice.trim() ? e(review!.advice).replace(/\n/g, "<br>") : "—"}</p></div>
        </div>`
      : `<div class="nd-empty nd-empty-small">${isSunday(end) ? "这一周还没有写总结，今天是周日，花几分钟回顾一下吧。" : "这一周还没有写总结，可以随时记下活动和状态。"}</div>`;

    return `<div class="nd-week-view">
      <section class="nd-hero nd-hero-range">
        <span class="nd-hero-orb nd-orb-a"></span><span class="nd-hero-orb nd-orb-b"></span>
        <div class="nd-range-main">
          <div class="nd-range-kicker">周视图${isCurrentWeek ? " · 本周" : ""}</div>
          <h2 class="nd-range-title">${formatWeekRange(start, end)}</h2>
          <p class="nd-range-sub">本周专业系统：第${plan.system.chapter}章 ${e(plan.system.name)} · 已学 ${stats.studyDone}/${stats.studyPointsTotal}</p>
        </div>
        <div class="nd-range-controls">
          <div class="nd-hero-nav">
            <button type="button" class="nd-hero-iconbtn" data-action="prev-week" aria-label="上一周" title="上一周">${icon("chevron-left", 18)}</button>
            <button type="button" class="nd-hero-today" data-action="go-today">${isCurrentWeek ? "回到今天" : "回到本周"}</button>
            <button type="button" class="nd-hero-iconbtn" data-action="next-week" aria-label="下一周" title="下一周">${icon("chevron-right", 18)}</button>
          </div>
        </div>
        <div class="nd-range-stats">
          <div><span>完成打卡</span><strong>${stats.totalDone}<em>/${stats.totalSlots}</em></strong></div>
          <div><span>完成率</span><strong>${stats.rate}<em>%</em></strong></div>
          <div><span>经期</span><strong>${stats.periodDays}<em> 天</em></strong></div>
          <div><span>体重记录</span><strong>${stats.weightEntries.length}<em> 次</em></strong></div>
        </div>
      </section>
      <main class="nd-main">
        <div class="nd-week-grid">${dayCards}</div>
        <section class="nd-card nd-week-review-preview ${filled ? "is-filled" : ""}">
          <div class="nd-week-review-head">
            <div>
              <h2>本周总结</h2>
              <p>${formatWeekRange(start, end)} · 第${plan.system.chapter}章 ${e(plan.system.name)}</p>
            </div>
            <button type="button" class="nd-btn nd-btn-primary" data-action="edit-review" data-kind="week">${icon("pen", 15)} ${filled ? "编辑周总结" : "写本周总结"}</button>
          </div>
          ${reviewPreview}
        </section>
      </main>
    </div>`;
  }

  /* -------------------------------- month view ------------------------------ */

  private buildMonthView(today: string): string {
    const data = this.plugin.data;
    const first = monthStart(this.selectedDate);
    const mk = monthKey(this.selectedDate);
    const cells = getMonthGrid(this.selectedDate);
    const totalDays = daysInMonth(this.selectedDate);
    const stats = buildPeriodStats(data, "month", first, today);
    const review = data.monthly[mk];
    const filled = hasReview(review);
    const isCurrentMonth = monthKey(today) === mk;

    const cellsHtml = cells
      .map((iso) => {
        if (!iso) return `<span class="nd-cal-cell is-empty" aria-hidden="true"></span>`;
        const day = readDay(data, iso);
        const isToday = iso === today;
        const isFuture = iso > today;
        const covering = findPeriodOn(data.periods, iso, today);
        const periodDay = covering
          ? Math.round((new Date(`${iso}T12:00:00`).getTime() - new Date(`${covering.start}T12:00:00`).getTime()) / 86400000) + 1
          : 0;
        const isPeriodStart = data.periods.some((p) => p.start === iso);
        const schedule = day.schedule.trim();
        const quote = truncate(day.highlight.text, 12);
        const doneCount = completionCount(day);
        return `<button type="button" class="nd-cal-cell ${isToday ? "is-today" : ""} ${isFuture ? "is-future" : ""} ${periodDay > 0 ? "is-period" : ""} ${isPeriodStart ? "is-period-start" : ""} ${doneCount === 5 ? "is-complete" : ""}" data-action="open-day" data-date="${iso}" aria-label="${formatFullCN(iso)}，完成 ${doneCount}/5 项">
          <span class="nd-cal-top">
            <span class="nd-cal-num">${Number(iso.slice(8, 10))}</span>
            ${periodDay > 0 ? `<span class="nd-cal-period" title="经期第 ${periodDay} 天">${periodDay}</span>` : ""}
          </span>
          <span class="nd-cal-schedule">${schedule ? e(truncate(schedule, 6)) : ""}</span>
          <span class="nd-cal-dots">
            ${CHECK_KEYS.map((key) => `<i class="nd-cal-dot ${isChecked(day, key) ? "is-done" : ""}"></i>`).join("")}
          </span>
          <span class="nd-cal-quote">${quote ? e(quote) : ""}</span>
        </button>`;
      })
      .join("");

    const reviewPreview = filled
      ? `<div class="nd-preview-columns">
          <div><h4>活动和状态</h4><p>${review!.summary.trim() ? e(review!.summary).replace(/\n/g, "<br>") : "—"}</p></div>
          <div><h4>给下月的建议</h4><p>${review!.advice.trim() ? e(review!.advice).replace(/\n/g, "<br>") : "—"}</p></div>
        </div>`
      : `<div class="nd-empty nd-empty-small">${isLastDayOfMonth(today) && isCurrentMonth ? "今天是本月最后一天，花几分钟写下这个月的总结吧。" : "这个月还没有写总结，点击右侧按钮随时记录。"}</div>`;

    return `<div class="nd-month-view">
      <section class="nd-hero nd-hero-range">
        <span class="nd-hero-orb nd-orb-a"></span><span class="nd-hero-orb nd-orb-b"></span>
        <div class="nd-range-main">
          <div class="nd-range-kicker">月视图${isCurrentMonth ? " · 本月" : ""}</div>
          <h2 class="nd-range-title">${formatMonthCN(first)}</h2>
          <p class="nd-range-sub">共 ${totalDays} 天 · 点击任意日期查看当天或补打卡</p>
        </div>
        <div class="nd-range-controls">
          <div class="nd-hero-nav">
            <button type="button" class="nd-hero-iconbtn" data-action="prev-month" aria-label="上个月" title="上个月">${icon("chevron-left", 18)}</button>
            <button type="button" class="nd-hero-today" data-action="go-today">${isCurrentMonth ? "回到今天" : "回到本月"}</button>
            <button type="button" class="nd-hero-iconbtn" data-action="next-month" aria-label="下个月" title="下个月">${icon("chevron-right", 18)}</button>
          </div>
        </div>
        <div class="nd-range-stats">
          <div><span>完成打卡</span><strong>${stats.totalDone}<em>/${stats.totalSlots}</em></strong></div>
          <div><span>完成率</span><strong>${stats.rate}<em>%</em></strong></div>
          <div><span>经期</span><strong>${stats.periodDays}<em> 天</em></strong></div>
          <div><span>体重记录</span><strong>${stats.weightEntries.length}<em> 次</em></strong></div>
        </div>
      </section>
      <main class="nd-main">
        <section class="nd-calendar-card">
          <div class="nd-cal-weekdays">${WEEKDAYS_SHORT.map((d) => `<span>${d}</span>`).join("")}</div>
          <div class="nd-cal-grid">${cellsHtml}</div>
          <div class="nd-cal-legend">
            <span class="nd-legend-title">5 个圆点依次代表</span>
            ${CHECK_KEYS.map((key) => `<span class="nd-legend-item"><i class="nd-legend-dot"></i>${CHECK_LABELS[key]}</span>`).join("")}
            <span class="nd-legend-sep"></span>
            <span class="nd-legend-item"><i class="nd-legend-dot is-done"></i>已完成</span>
            <span class="nd-legend-item"><i class="nd-period-swatch"></i>经期</span>
          </div>
        </section>
        <section class="nd-card nd-week-review-preview ${filled ? "is-filled" : ""}">
          <div class="nd-week-review-head">
            <div>
              <h2>本月总结</h2>
              <p>${formatMonthCN(first)} · 覆盖 ${stats.studySystems.length} 个专业系统</p>
            </div>
            <button type="button" class="nd-btn nd-btn-primary" data-action="edit-review" data-kind="month">${icon("pen", 15)} ${filled ? "编辑月总结" : "写本月总结"}</button>
          </div>
          ${reviewPreview}
        </section>
      </main>
    </div>`;
  }

  /* ---------------------------------- year view ----------------------------- */

  private buildYearView(today: string): string {
    const data = this.plugin.data;
    const year = Number(this.selectedDate.slice(0, 4));
    const overview = buildYearOverview(data, `${year}-01-01`, today);
    const currentYear = Number(today.slice(0, 4));
    const isCurrentYear = year === currentYear;

    const monthCards = overview.months
      .map((m) => {
        const cells = getMonthGrid(m.from)
          .map((cell) => {
            if (!cell) return `<span class="nd-year-day is-blank" aria-hidden="true"></span>`;
            const day = readDay(data, cell);
            const done = completionCount(day);
            const isToday = cell === today;
            const future = cell > today;
            const covering = findPeriodOn(data.periods, cell, today);
            const pDay = covering
              ? Math.round((new Date(`${cell}T12:00:00`).getTime() - new Date(`${covering.start}T12:00:00`).getTime()) / 86400000) + 1
              : 0;
            const heat = future ? 0 : done;
            const label = `${formatMonthDay(cell)} · ${future ? "未到" : `完成 ${done}/5 项`}${pDay > 0 ? ` · 经期第 ${pDay} 天` : ""}`;
            return `<button type="button" class="nd-year-day heat-${heat} ${isToday ? "is-today" : ""} ${future ? "is-future" : ""} ${pDay > 0 ? "is-period" : ""}" data-action="open-day" data-date="${cell}" aria-label="${formatFullCN(cell)}，${label}" title="${label}">${Number(cell.slice(8, 10))}</button>`;
          })
          .join("");

        const footItems: string[] = [];
        if (!m.isFuture) {
          footItems.push(`<span class="nd-year-rate">完成率 ${m.rate}%</span>`);
          if (m.periodDays > 0) footItems.push(`<span class="is-period">${icon("heart", 12)} 经期 ${m.periodDays} 天</span>`);
          if (m.weightCount > 0) footItems.push(`<span>${icon("scale", 12)} 体重 ${m.weightCount} 次</span>`);
        }
        return `<section class="nd-year-month ${m.isFuture ? "is-future" : ""} ${m.isCurrent ? "is-current" : ""}" data-month="${m.key}">
          <header class="nd-year-month-head">
            <button type="button" class="nd-year-month-title" data-action="open-month" data-date="${m.from}" title="打开${m.month}月月视图">
              <span class="nd-year-month-num">${m.month}月</span>
            </button>
            <span class="nd-year-month-meta">${m.isFuture ? "未到" : `<em>${m.totalDone}</em>/${m.totalSlots} 项`}</span>
            <button type="button" class="nd-year-month-go" data-action="open-month" data-date="${m.from}" aria-label="打开${m.month}月月视图" title="查看月视图">${icon("arrow-right", 14)}</button>
          </header>
          <div class="nd-year-mini-weekdays">${WEEKDAYS_SHORT.map((d) => `<span>${d.slice(1)}</span>`).join("")}</div>
          <div class="nd-year-mini-grid">${cells}</div>
          <div class="nd-year-month-foot">${m.isFuture ? `<span class="nd-year-foot-muted">这个月还没到</span>` : footItems.join("")}</div>
        </section>`;
      })
      .join("");

    const monthCount = overview.months.filter((m) => !m.isFuture).length;
    const subline =
      overview.totalSlots === 0
        ? "新的一年，慢慢开始记录吧"
        : `年度回顾 · 统计至 ${formatMonthDay(overview.countedTo)} · 共 ${monthCount} 个月`;

    return `<div class="nd-year-view">
      <section class="nd-hero nd-hero-range nd-year-hero">
        <span class="nd-hero-orb nd-orb-a"></span><span class="nd-hero-orb nd-orb-b"></span>
        <div class="nd-range-main">
          <div class="nd-range-kicker">年视图${isCurrentYear ? " · 今年" : ""}</div>
          <h2 class="nd-range-title">${year}年</h2>
          <p class="nd-range-sub">${subline}</p>
        </div>
        <div class="nd-range-controls">
          <div class="nd-hero-nav">
            <button type="button" class="nd-hero-iconbtn" data-action="prev-year" aria-label="上一年" title="上一年">${icon("chevron-left", 18)}</button>
            <button type="button" class="nd-hero-today" data-action="go-today">${isCurrentYear ? "回到今天" : "回到今年"}</button>
            <button type="button" class="nd-hero-iconbtn" data-action="next-year" aria-label="下一年" title="下一年">${icon("chevron-right", 18)}</button>
          </div>
        </div>
        <div class="nd-range-stats">
          <div><span>完成打卡</span><strong>${overview.totalDone}<em>/${overview.totalSlots}</em></strong></div>
          <div><span>完成率</span><strong>${overview.totalSlots > 0 ? `${overview.rate}<em>%</em>` : "—"}</strong></div>
          <div><span>经期</span><strong>${overview.periodDays}<em> 天</em></strong></div>
          <div><span>体重记录</span><strong>${overview.weightCount}<em> 次</em></strong></div>
        </div>
      </section>
      <div class="nd-year-legend">
        <span class="nd-year-legend-label">打卡强度</span>
        <span class="nd-year-heat-scale">${[0, 1, 2, 3, 4, 5]
          .map((n) => `<i class="nd-year-swatch heat-${n}" title="${n === 0 ? "未打卡" : `完成 ${n} 项`}"></i>`)
          .join("")}</span>
        <span class="nd-year-legend-note">少 → 多</span>
        <span class="nd-legend-sep"></span>
        <span class="nd-year-legend-item"><i class="nd-year-period-mark"></i>经期</span>
        <span class="nd-year-legend-item"><i class="nd-year-today-mark"></i>今天</span>
        <span class="nd-year-legend-tip">点击月份看月视图，点击日期看当天</span>
      </div>
      <div class="nd-year-grid">${monthCards}</div>
    </div>`;
  }

  /* ---------------------------------- chart --------------------------------- */

  private redrawChart(): void {
    const chartEl = this.contentEl.querySelector<HTMLElement>(".nd-chart");
    if (!chartEl) {
      this.resizeObserver?.disconnect();
      this.resizeObserver = null;
      this.observedChartEl = null;
      return;
    }
    const measured = Math.floor(chartEl.clientWidth || 0);
    const width = Math.max(280, measured || 620);
    chartEl.innerHTML = this.buildWeightChart(width);
    this.lastChartWidth = width;

    if (this.observedChartEl !== chartEl) {
      this.resizeObserver?.disconnect();
      if (typeof ResizeObserver !== "undefined") {
        this.resizeObserver = new ResizeObserver(() => {
          const next = Math.floor(chartEl.clientWidth || 0);
          if (next > 0 && Math.abs(next - this.lastChartWidth) > 4) this.redrawChart();
        });
        this.resizeObserver.observe(chartEl);
      }
      this.observedChartEl = chartEl;
    }
  }

  private buildWeightChart(width: number): string {
    const all = [...this.plugin.data.weights].sort((a, b) => a.date.localeCompare(b.date));
    const points = all.slice(-14);
    if (!points.length) {
      return `<div class="nd-chart-empty">
        <svg width="220" height="76" viewBox="0 0 220 76" fill="none" aria-hidden="true">
          <path d="M4 58 C 34 54, 42 36, 68 40 S 102 62, 128 44 S 166 18, 192 28 S 208 22, 216 16" stroke="#c9d1f7" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="5 7"/>
          <circle cx="68" cy="40" r="4" fill="#fff" stroke="#a7b3f4" stroke-width="2"/>
          <circle cx="128" cy="44" r="4" fill="#fff" stroke="#a7b3f4" stroke-width="2"/>
          <circle cx="192" cy="28" r="4" fill="#fff" stroke="#a7b3f4" stroke-width="2"/>
        </svg>
        <p>记录第一笔体重后，这里会生成折线图</p>
      </div>`;
    }

    const w = Math.max(280, Math.round(width));
    const h = 224;
    const pad = { l: 42, r: 20, t: 26, b: 30 };
    const plotW = w - pad.l - pad.r;
    const plotH = h - pad.t - pad.b;
    const baseY = pad.t + plotH;

    const values = points.map((p) => p.kg);
    let dataMin = Math.min(...values);
    let dataMax = Math.max(...values);
    if (dataMax - dataMin < 0.6) {
      dataMin -= 0.5;
      dataMax += 0.5;
    }
    const margin = Math.max(0.4, (dataMax - dataMin) * 0.22);
    const yMin = Math.max(0, Math.floor((dataMin - margin) * 2) / 2);
    const yMax = Math.ceil((dataMax + margin) * 2) / 2;
    const span = Math.max(0.5, yMax - yMin);

    const n = points.length;
    const xFor = (i: number) => (n === 1 ? pad.l + plotW / 2 : pad.l + (plotW * i) / (n - 1));
    const yFor = (value: number) => pad.t + plotH - ((value - yMin) / span) * plotH;

    const coords = points.map((p, i) => ({ x: Number(xFor(i).toFixed(2)), y: Number(yFor(p.kg).toFixed(2)), ...p }));

    const gridLines: string[] = [];
    const yLabels: string[] = [];
    const ticks = 3;
    for (let i = 0; i <= ticks; i++) {
      const value = yMin + (span * i) / ticks;
      const y = pad.t + plotH - (plotH * i) / ticks;
      gridLines.push(`<line x1="${pad.l}" y1="${y.toFixed(1)}" x2="${w - pad.r}" y2="${y.toFixed(1)}" stroke="#e9ebf8" stroke-width="1" stroke-dasharray="${i === 0 ? "0" : "4 5"}"/>`);
      yLabels.push(`<text x="${pad.l - 9}" y="${(y + 4).toFixed(1)}" text-anchor="end" class="nd-chart-ylabel">${value.toFixed(1)}</text>`);
    }

    const maxXLabels = w < 430 ? 4 : 6;
    const indices: number[] = [];
    if (n <= maxXLabels) {
      for (let i = 0; i < n; i++) indices.push(i);
    } else {
      for (let k = 0; k < maxXLabels; k++) {
        const idx = Math.round((k * (n - 1)) / (maxXLabels - 1));
        if (!indices.includes(idx)) indices.push(idx);
      }
    }
    const xLabels = indices
      .map((i) => {
        const anchor = n === 1 ? "middle" : i === 0 ? "start" : i === n - 1 ? "end" : "middle";
        return `<text x="${coords[i].x.toFixed(1)}" y="${h - 8}" text-anchor="${anchor}" class="nd-chart-xlabel">${formatShort(coords[i].date)}</text>`;
      })
      .join("");

    const linePath = coords.map((c, i) => `${i === 0 ? "M" : "L"}${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(" ");
    const areaPath = `${linePath} L${coords[n - 1].x.toFixed(1)} ${baseY.toFixed(1)} L${coords[0].x.toFixed(1)} ${baseY.toFixed(1)} Z`;

    const dots = coords
      .map((c, i) => {
        const isLatest = i === n - 1;
        return `<circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="${isLatest ? 5 : 3.6}" fill="#ffffff" stroke="${isLatest ? "#6270DA" : "#8492EA"}" stroke-width="${isLatest ? 3 : 2.2}"><title>${formatDot(c.date)} · ${c.kg.toFixed(1)} kg</title></circle>`;
      })
      .join("");

    const last = coords[n - 1];
    const latestAnchor = last.x > w - 70 ? "end" : last.x < pad.l + 46 ? "start" : "middle";
    const latestLabelY = last.y - 13 < 15 ? last.y + 21 : last.y - 13;
    const latestLabel = `<text x="${last.x.toFixed(1)}" y="${latestLabelY.toFixed(1)}" text-anchor="${latestAnchor}" class="nd-chart-latest">${last.kg.toFixed(1)} kg</text>`;

    const singleHint =
      n === 1
        ? `<text x="${(pad.l + plotW / 2).toFixed(1)}" y="${(pad.t + plotH / 2 + 34).toFixed(1)}" text-anchor="middle" class="nd-chart-hint">再记录一次，就会连成折线</text>`
        : "";

    return `<svg class="nd-chart-svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="体重变化折线图，最近 ${n} 次记录">
      <defs>
        <linearGradient id="ndWeightFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#8492EA" stop-opacity="0.22"/>
          <stop offset="100%" stop-color="#8492EA" stop-opacity="0.02"/>
        </linearGradient>
      </defs>
      ${gridLines.join("")}
      ${yLabels.join("")}
      <path d="${areaPath}" fill="url(#ndWeightFill)"/>
      <path d="${linePath}" fill="none" stroke="#7583E3" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
      ${dots}
      ${latestLabel}
      ${xLabels}
      ${singleHint}
    </svg>`;
  }

  /* -------------------------------- interaction ----------------------------- */

  private handleClick(evt: MouseEvent): void {
    const target = evt.target as HTMLElement | null;
    const actionEl = target?.closest<HTMLElement>("[data-action]");
    if (!actionEl) return;
    const action = actionEl.dataset.action;

    switch (action) {
      case "set-mode": {
        const mode = actionEl.dataset.mode as ViewMode;
        if (mode === "day" || mode === "week" || mode === "month" || mode === "year") {
          this.mode = mode;
          this.render();
          this.contentEl.scrollTop = 0;
        }
        break;
      }
      case "prev-day":
        this.selectedDate = addDays(this.selectedDate, -1);
        this.mode = "day";
        this.render();
        break;
      case "next-day":
        this.selectedDate = addDays(this.selectedDate, 1);
        this.mode = "day";
        this.render();
        break;
      case "go-today":
        this.selectedDate = todayISO();
        this.render();
        this.contentEl.scrollTop = 0;
        break;
      case "prev-week":
        this.selectedDate = addDays(this.selectedDate, -7);
        this.render();
        break;
      case "next-week":
        this.selectedDate = addDays(this.selectedDate, 7);
        this.render();
        break;
      case "prev-month":
        this.selectedDate = shiftMonth(this.selectedDate, -1);
        this.render();
        break;
      case "next-month":
        this.selectedDate = shiftMonth(this.selectedDate, 1);
        this.render();
        break;
      case "prev-year":
        this.selectedDate = shiftMonth(this.selectedDate, -12);
        this.render();
        break;
      case "next-year":
        this.selectedDate = shiftMonth(this.selectedDate, 12);
        this.render();
        break;
      case "open-month": {
        const date = actionEl.dataset.date;
        if (date && isValidISO(date)) {
          this.selectedDate = monthKey(date) === monthKey(todayISO()) ? todayISO() : date;
          this.mode = "month";
          this.render();
          this.contentEl.scrollTop = 0;
        }
        break;
      }
      case "open-day": {
        const date = actionEl.dataset.date;
        if (date && isValidISO(date)) {
          this.selectedDate = date;
          this.mode = "day";
          this.render();
          this.contentEl.scrollTop = 0;
        }
        break;
      }
      case "toggle-check": {
        const key = actionEl.dataset.check as CheckKey;
        if (key) this.toggleCheck(key);
        break;
      }
      case "toggle-study-day": {
        const date = actionEl.dataset.date;
        if (date && isValidISO(date)) this.toggleStudyDay(date);
        break;
      }
      case "toggle-exercise": {
        const index = Number(actionEl.dataset.index);
        this.toggleExercise(index);
        break;
      }
      case "quick-exercise": {
        const name = actionEl.dataset.name || "";
        this.addExercise(name);
        break;
      }
      case "remove-exercise": {
        const index = Number(actionEl.dataset.index);
        this.removeExercise(index);
        break;
      }
      case "toggle-panel": {
        const panel = actionEl.dataset.panel;
        if (panel) this.togglePanel(panel);
        break;
      }
      case "set-mood": {
        const mood = actionEl.dataset.mood || "";
        const day = ensureDay(this.plugin.data, this.selectedDate);
        day.highlight.mood = day.highlight.mood === mood ? "" : mood;
        day.updatedAt = Date.now();
        this.plugin.queueSave();
        this.updateMoodDom(day);
        break;
      }
      case "open-source": {
        const file = actionEl.dataset.file;
        const heading = actionEl.dataset.heading;
        if (file && heading) this.openSource(file, heading);
        break;
      }
      case "delete-weight": {
        const date = actionEl.dataset.date;
        if (date) {
          this.plugin.data.weights = this.plugin.data.weights.filter((w) => w.date !== date);
          this.plugin.queueSave();
          this.render(true);
        }
        break;
      }
      case "delete-period": {
        const id = actionEl.dataset.id;
        if (id) {
          this.plugin.data.periods = this.plugin.data.periods.filter((p) => p.id !== id);
          this.plugin.queueSave();
          this.render(true);
        }
        break;
      }
      case "start-period": {
        this.startPeriod();
        break;
      }
      case "end-period": {
        this.endPeriod();
        break;
      }
      case "autofill-review": {
        const kind = actionEl.dataset.kind === "month" ? "month" : "week";
        this.autofillReview(kind);
        break;
      }
      case "open-review": {
        const kind = actionEl.dataset.kind === "month" ? "month" : "week";
        const date = actionEl.dataset.date;
        this.openReview(kind, date && isValidISO(date) ? date : todayISO());
        break;
      }
      case "edit-review": {
        const kind = actionEl.dataset.kind === "month" ? "month" : "week";
        const today = todayISO();
        let date = this.selectedDate;
        if (kind === "week") {
          const start = weekStart(date);
          const end = addDays(start, 6);
          date = today >= start && today <= end ? today : end;
        } else {
          date = monthKey(date) === monthKey(today) ? today : lastDayOfMonth(date);
        }
        this.openReview(kind, date);
        break;
      }
      case "open-prof-summary": {
        this.selectedDate = todayISO();
        this.mode = "day";
        this.render();
        this.scrollToCard("study");
        break;
      }
      case "set-schedule": {
        const value = actionEl.dataset.value || "";
        const day = ensureDay(this.plugin.data, this.selectedDate);
        day.schedule = day.schedule === value ? "" : value;
        day.updatedAt = Date.now();
        this.plugin.queueSave();
        this.updateScheduleDom(day.schedule, true);
        break;
      }
      case "clear-schedule": {
        const day = ensureDay(this.plugin.data, this.selectedDate);
        day.schedule = "";
        day.updatedAt = Date.now();
        this.plugin.queueSave();
        this.updateScheduleDom("", true);
        break;
      }
    }
  }

  private handleKeydown(evt: KeyboardEvent): void {
    if (evt.key !== "Enter" && evt.key !== " ") return;
    const target = evt.target as HTMLElement | null;
    if (!target) return;
    const clickable = target.closest<HTMLElement>(".nd-clickable[data-action='toggle-panel']");
    if (clickable && target === clickable) {
      evt.preventDefault();
      clickable.click();
    }
  }

  private handleInput(evt: Event): void {
    const target = evt.target as HTMLInputElement | HTMLTextAreaElement | null;
    if (!target || !target.dataset || !target.dataset.field) return;
    const field = target.dataset.field;
    const value = target.value;
    const data = this.plugin.data;

    if (field === "cantonese-note" || field === "french-note") {
      const day = ensureDay(data, this.selectedDate);
      const key = field === "cantonese-note" ? "cantonese" : "french";
      day[key].note = value;
      day.updatedAt = Date.now();
      this.plugin.queueSave();
    } else if (field === "highlight-text") {
      const day = ensureDay(data, this.selectedDate);
      day.highlight.text = value;
      day.updatedAt = Date.now();
      this.plugin.queueSave();
      this.updateHighlightPreview(day);
      if (target instanceof HTMLTextAreaElement) autoGrowTextarea(target);
    } else if (field === "schedule-custom") {
      const day = ensureDay(data, this.selectedDate);
      day.schedule = value.trim();
      day.updatedAt = Date.now();
      this.plugin.queueSave();
      this.updateScheduleDom(day.schedule, false);
    } else if (field === "week-summary" || field === "week-advice") {
      const review = ensureWeekReview(data, this.selectedDate);
      if (field === "week-summary") review.summary = value;
      else review.advice = value;
      review.updatedAt = Date.now();
      this.plugin.queueSave();
      this.updateReviewHeader("week");
    } else if (field === "month-summary" || field === "month-advice") {
      const review = ensureMonthReview(data, this.selectedDate);
      if (field === "month-summary") review.summary = value;
      else review.advice = value;
      review.updatedAt = Date.now();
      this.plugin.queueSave();
      this.updateReviewHeader("month");
    }

    if (target instanceof HTMLTextAreaElement && target.classList.contains("nd-autogrow")) {
      autoGrowTextarea(target);
    }
  }

  private handleChange(evt: Event): void {
    const target = evt.target as HTMLInputElement | null;
    if (target?.dataset?.field === "jump-date") {
      if (isValidISO(target.value)) {
        this.selectedDate = target.value;
        this.mode = "day";
        this.render();
      } else {
        target.value = this.selectedDate;
      }
    }
  }

  private handleSubmit(evt: Event): void {
    const form = (evt.target as HTMLElement | null)?.closest<HTMLFormElement>("form[data-form]");
    if (!form) return;
    evt.preventDefault();
    const kind = form.dataset.form;

    if (kind === "add-exercise") {
      const input = form.querySelector<HTMLInputElement>(".nd-exercise-input");
      const name = input?.value.trim() || "";
      if (!name) {
        input?.focus();
        return;
      }
      this.addExercise(name);
    } else if (kind === "add-weight") {
      const dateInput = form.querySelector<HTMLInputElement>(".nd-weight-date");
      const kgInput = form.querySelector<HTMLInputElement>(".nd-weight-kg");
      const date = dateInput?.value || "";
      const kg = Number(kgInput?.value);
      if (!isValidISO(date) || !Number.isFinite(kg) || kg < 20 || kg > 300) {
        new Notice("Nice Day：请输入有效的日期和体重（20–300 kg）。");
        return;
      }
      const rounded = Math.round(kg * 100) / 100;
      const existing = this.plugin.data.weights.find((w) => w.date === date);
      if (existing) existing.kg = rounded;
      else this.plugin.data.weights.push({ date, kg: rounded });
      this.plugin.data.weights.sort((a, b) => a.date.localeCompare(b.date));
      this.plugin.queueSave();
      new Notice(`Nice Day：已记录 ${formatMonthDay(date)} 体重 ${rounded.toFixed(1)} kg`, 2500);
      this.render(true);
    } else if (kind === "add-period") {
      const startInput = form.querySelector<HTMLInputElement>(".nd-period-start");
      const endInput = form.querySelector<HTMLInputElement>(".nd-period-end");
      const noteInput = form.querySelector<HTMLInputElement>(".nd-period-note");
      const start = startInput?.value || "";
      const end = endInput?.value || "";
      if (!isValidISO(start)) {
        new Notice("Nice Day：请选择经期开始日期。");
        return;
      }
      if (end && (!isValidISO(end) || end < start)) {
        new Notice("Nice Day：结束日期不能早于开始日期。");
        return;
      }
      const today = todayISO();
      const overlap = periodOverlaps(this.plugin.data.periods, start, end, today);
      if (overlap) {
        new Notice(`Nice Day：与已有记录（${formatDot(overlap.start)} – ${overlap.end ? formatDot(overlap.end) : "进行中"}）日期重叠，请检查。`, 5000);
        return;
      }
      this.plugin.data.periods.push({
        id: `period-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        start,
        end,
        note: noteInput?.value.trim() || "",
      });
      this.plugin.data.periods = sortedPeriods(this.plugin.data.periods);
      this.plugin.queueSave();
      this.render(true);
    }
  }

  /* --------------------------------- actions -------------------------------- */

  private toggleCheck(key: CheckKey): void {
    const day = ensureDay(this.plugin.data, this.selectedDate);
    const next = !isChecked(day, key);
    setChecked(day, key, next);
    this.plugin.queueSave();
    this.updateCardDom(key, next);
    if (key === "study") {
      this.updateStudyProgressDom();
      this.updateStudyPointDom(this.selectedDate);
      this.updateStudyMoreDom();
    }
    if (key === "highlight") this.updateHighlightPreview(day);
  }

  private toggleStudyDay(date: string): void {
    const day = ensureDay(this.plugin.data, date);
    day.study.done = !day.study.done;
    day.updatedAt = Date.now();
    this.plugin.queueSave();
    this.updateStudyPointDom(date);
    this.updateStudyProgressDom();
    this.updateStudyMoreDom();
    if (date === this.selectedDate) this.updateCardDom("study", day.study.done);
  }

  private toggleExercise(index: number): void {
    if (!Number.isInteger(index)) return;
    const day = ensureDay(this.plugin.data, this.selectedDate);
    const item = day.fitness.items[index];
    if (!item) return;
    item.done = !item.done;
    day.updatedAt = Date.now();
    this.plugin.queueSave();
    this.updateExerciseDom(index);
  }

  private addExercise(rawName: string): void {
    const name = clampText(rawName.replace(/\s+/g, " ").trim(), 60);
    if (!name) return;
    const day = ensureDay(this.plugin.data, this.selectedDate);
    if (day.fitness.items.some((item) => item.name === name)) {
      new Notice("Nice Day：今天已经有这个项目啦。", 2000);
      return;
    }
    day.fitness.items.push({
      id: `ex-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name,
      done: false,
    });
    day.updatedAt = Date.now();
    this.plugin.queueSave();
    this.render(true);
    window.requestAnimationFrame(() => {
      this.contentEl.querySelector<HTMLInputElement>(".nd-exercise-input")?.focus();
    });
  }

  private removeExercise(index: number): void {
    const day = ensureDay(this.plugin.data, this.selectedDate);
    if (!day.fitness.items[index]) return;
    day.fitness.items.splice(index, 1);
    day.updatedAt = Date.now();
    this.plugin.queueSave();
    this.render(true);
  }

  private togglePanel(panel: string): void {
    if (panel === "schedule") {
      this.expanded.schedule = !this.expanded.schedule;
      const open = this.expanded.schedule;
      const chip = this.contentEl.querySelector<HTMLElement>(".nd-schedule-chip");
      const editor = this.contentEl.querySelector<HTMLElement>(".nd-schedule-editor");
      chip?.classList.toggle("is-open", open);
      chip?.setAttribute("aria-expanded", String(open));
      editor?.classList.toggle("is-open", open);
      return;
    }
    if (panel === "weight") {
      this.expanded.weight = !this.expanded.weight;
      const open = this.expanded.weight;
      const block = this.contentEl.querySelector<HTMLElement>(".nd-weight-block");
      block?.classList.toggle("is-open", open);
      const toggle = block?.querySelector<HTMLElement>(".nd-weight-toggle");
      toggle?.setAttribute("aria-expanded", String(open));
      if (open) window.requestAnimationFrame(() => this.redrawChart());
      return;
    }
    if (!(panel in this.expanded)) return;
    this.expanded[panel] = !this.expanded[panel];
    const open = this.expanded[panel];
    const card = this.contentEl.querySelector<HTMLElement>(`.nd-collapsible[data-card="${panel}"]`);
    if (card) {
      card.classList.toggle("is-open", open);
      const trigger = card.querySelector<HTMLElement>(".nd-clickable");
      trigger?.setAttribute("aria-expanded", String(open));
    }
  }

  private openReview(kind: "week" | "month", date: string): void {
    const today = todayISO();
    if (kind === "week") {
      this.selectedDate = clampToWeek(date, today);
      this.expanded.weekReview = true;
      this.pendingScrollCard = "weekReview";
    } else {
      this.selectedDate = monthKey(date) === monthKey(today) ? today : lastDayOfMonth(date);
      this.expanded.monthReview = true;
      this.pendingScrollCard = "monthReview";
    }
    this.mode = "day";
    this.render();
  }

  private openSource(file: string, heading: string): void {
    const folder = (this.plugin.data.settings.profDir || "").replace(/\/+$/g, "").replace(/^\/+/g, "");
    if (!folder) {
      new Notice("Nice Day：请先在插件设置中填写专业学习笔记文件夹。");
      return;
    }
    const path = `${folder}/${file}`;
    const abstract = this.app.vault.getAbstractFileByPath(path);
    if (!abstract) {
      new Notice(`Nice Day：找不到原文笔记\n${path}\n请在「设置 → Nice Day」中检查专业学习笔记文件夹。`, 7000);
      return;
    }
    const link = `${path.replace(/\.md$/i, "")}#${heading}`;
    void this.app.workspace.openLinkText(link, "", "tab");
  }

  private startPeriod(): void {
    const today = todayISO();
    if (getOngoingPeriod(this.plugin.data.periods, today)) return;
    const start = today;
    if (periodOverlaps(this.plugin.data.periods, start, "", today)) {
      new Notice("Nice Day：今天已有经期记录，请检查已有记录。");
      return;
    }
    this.plugin.data.periods.push({
      id: `period-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      start,
      end: "",
      note: "",
    });
    this.plugin.data.periods = sortedPeriods(this.plugin.data.periods);
    this.plugin.queueSave();
    new Notice("Nice Day：已记录经期开始，记得照顾好自己。", 3000);
    this.render(true);
  }

  private endPeriod(): void {
    const today = todayISO();
    const ongoing = getOngoingPeriod(this.plugin.data.periods, today);
    if (!ongoing) return;
    ongoing.end = today < ongoing.start ? ongoing.start : today;
    this.plugin.data.periods = sortedPeriods(this.plugin.data.periods);
    this.plugin.queueSave();
    new Notice("Nice Day：已记录经期结束。", 2500);
    this.render(true);
  }

  private autofillReview(kind: "week" | "month"): void {
    const today = todayISO();
    const data = this.plugin.data;
    const review = kind === "week" ? ensureWeekReview(data, this.selectedDate) : ensureMonthReview(data, this.selectedDate);
    const generated = autoSummaryText(data, kind, this.selectedDate, today);
    review.summary = review.summary.trim() ? `${review.summary.trimEnd()}\n${generated}` : generated;
    review.updatedAt = Date.now();
    this.plugin.queueSave();

    const cardId = kind === "week" ? "weekReview" : "monthReview";
    const card = this.contentEl.querySelector<HTMLElement>(`[data-card="${cardId}"]`);
    const textarea = card?.querySelector<HTMLTextAreaElement>(`textarea[data-field="${kind}-summary"]`);
    if (textarea) {
      textarea.value = review.summary;
      autoGrowTextarea(textarea);
    }
    this.updateReviewHeader(kind);
    new Notice("Nice Day：已根据打卡数据生成小结，你可以继续补充感受和建议。", 3000);
  }

  private scrollToCard(cardId: string): void {
    window.requestAnimationFrame(() => {
      const el = this.contentEl.querySelector<HTMLElement>(`[data-card="${cardId}"]`);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  /* ------------------------------ DOM updaters ------------------------------ */

  private updateCardDom(key: CheckKey, done: boolean): void {
    const card = this.contentEl.querySelector<HTMLElement>(`.nd-card[data-card="${key}"]`);
    if (!card) return;
    card.classList.toggle("is-done", done);
    const btn = card.querySelector<HTMLElement>(".nd-check");
    if (btn) {
      btn.setAttribute("aria-pressed", String(done));
      btn.setAttribute("aria-label", done ? "取消完成" : "标记完成");
      btn.title = done ? "点击取消完成" : "点击完成打卡";
    }
    const status = card.querySelector<HTMLElement>(".nd-card-status");
    if (status) status.textContent = done ? "已完成" : "未打卡";
  }

  private updateStudyProgressDom(): void {
    const plan = getWeekStudyPlan(this.selectedDate);
    const count = studyDoneCount(this.plugin.data, plan);
    const progressEl = this.contentEl.querySelector<HTMLElement>(".nd-study-progress");
    if (progressEl) progressEl.textContent = `已学 ${count}/${plan.points.length}`;
    const bar = this.contentEl.querySelector<HTMLElement>(".nd-study-progress-wrap .nd-progress-bar i");
    if (bar) (bar as HTMLElement).style.width = `${plan.points.length ? Math.round((count / plan.points.length) * 100) : 0}%`;
  }

  private updateStudyPointDom(date: string): void {
    const detail = this.contentEl.querySelector<HTMLElement>(`.nd-point[data-date="${date}"]`);
    if (!detail) return;
    const done = readDay(this.plugin.data, date).study.done;
    detail.classList.toggle("is-done", done);
    const state = detail.querySelector<HTMLElement>(".nd-point-state");
    if (state) state.textContent = done ? "已学" : "待学";
    const btn = detail.querySelector<HTMLElement>(".nd-point-toggle");
    if (btn) {
      btn.classList.toggle("is-done", done);
      btn.innerHTML = done ? `${icon("check", 14)} 已学习` : "标记已学习";
    }
  }

  private updateStudyMoreDom(): void {
    const more = this.contentEl.querySelector<HTMLElement>(".nd-study-more");
    if (!more) return;
    const plan = getWeekStudyPlan(this.selectedDate);
    let total = 0;
    let done = 0;
    plan.points.forEach((_, index) => {
      const date = addDays(plan.weekStart, index);
      if (date === this.selectedDate) return;
      total++;
      if (readDay(this.plugin.data, date).study.done) done++;
    });
    const el = more.querySelector<HTMLElement>(".nd-study-more-done");
    if (el) el.textContent = `已学 ${done}/${total}`;
  }

  private updateExerciseDom(index: number): void {
    const day = readDay(this.plugin.data, this.selectedDate);
    const row = this.contentEl.querySelector<HTMLElement>(`.nd-exercise-item[data-exercise-index="${index}"]`);
    const item = day.fitness.items[index];
    if (row && item) {
      row.classList.toggle("is-done", item.done);
      const btn = row.querySelector<HTMLElement>(".nd-item-check");
      if (btn) btn.setAttribute("aria-pressed", String(item.done));
    }
    const count = day.fitness.items.filter((i) => i.done).length;
    const countEl = this.contentEl.querySelector<HTMLElement>(".nd-exercise-count");
    if (countEl) countEl.textContent = `${count}/${day.fitness.items.length} 项已完成`;
  }

  private updateMoodDom(day: DayData): void {
    const card = this.contentEl.querySelector<HTMLElement>('[data-card="highlight"]');
    if (!card) return;
    card.querySelectorAll<HTMLElement>(".nd-mood").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.mood === day.highlight.mood);
    });
    this.updateHighlightPreview(day);
  }

  private updateHighlightPreview(day: DayData): void {
    const preview = this.contentEl.querySelector<HTMLElement>('[data-card="highlight"] .nd-card-preview');
    if (preview) preview.textContent = this.highlightPreview(day);
  }

  private updateReviewHeader(kind: "week" | "month"): void {
    const today = todayISO();
    const cardId = kind === "week" ? "weekReview" : "monthReview";
    const card = this.contentEl.querySelector<HTMLElement>(`[data-card="${cardId}"]`);
    if (!card) return;
    const review = kind === "week" ? weekReview(this.plugin.data, this.selectedDate) : monthReview(this.plugin.data, this.selectedDate);
    const due = kind === "week" ? weekEnd(this.selectedDate) === today : lastDayOfMonth(this.selectedDate) === today;
    const status = reviewStatusLabel(review, due);
    card.classList.toggle("is-filled", hasReview(review));
    const pill = card.querySelector<HTMLElement>(".nd-status-pill");
    if (pill) {
      pill.textContent = status.text;
      pill.className = `nd-status-pill tone-${status.tone}`;
    }
  }

  private updateScheduleDom(value: string, syncInput: boolean): void {
    const chip = this.contentEl.querySelector<HTMLElement>(".nd-schedule-chip");
    if (!chip) return;
    chip.classList.toggle("has-value", !!value);
    const label = chip.querySelector<HTMLElement>("[data-schedule-label]");
    if (label) label.textContent = value || "安排";
    const input = this.contentEl.querySelector<HTMLInputElement>(".nd-schedule-input");
    if (syncInput && input) input.value = value;
    this.contentEl.querySelectorAll<HTMLElement>(".nd-sched-preset").forEach((btn) => {
      btn.classList.toggle("is-active", (btn.dataset.value || "") === value);
    });
  }
}

function clampToWeek(date: string, fallbackToday: string): string {
  const start = weekStart(date);
  const end = addDays(start, 6);
  if (fallbackToday >= start && fallbackToday <= end) return fallbackToday;
  return date < start ? start : date > end ? end : date;
}
