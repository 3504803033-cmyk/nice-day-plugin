"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/main.ts
var main_exports = {};
__export(main_exports, {
  default: () => NiceDayPlugin
});
module.exports = __toCommonJS(main_exports);
var import_obsidian2 = require("obsidian");

// src/date.ts
var WEEKDAYS_SHORT = ["\u5468\u4E00", "\u5468\u4E8C", "\u5468\u4E09", "\u5468\u56DB", "\u5468\u4E94", "\u5468\u516D", "\u5468\u65E5"];
var WEEKDAYS_LONG = ["\u661F\u671F\u4E00", "\u661F\u671F\u4E8C", "\u661F\u671F\u4E09", "\u661F\u671F\u56DB", "\u661F\u671F\u4E94", "\u661F\u671F\u516D", "\u661F\u671F\u65E5"];
function pad2(n) {
  return n < 10 ? `0${n}` : `${n}`;
}
function toISO(date) {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}
function todayISO() {
  return toISO(/* @__PURE__ */ new Date());
}
function fromISO(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d, 12, 0, 0, 0);
}
function isValidISO(iso) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(y, m - 1, d, 12);
  return date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d;
}
function addDays(iso, amount) {
  const d = fromISO(iso);
  d.setDate(d.getDate() + amount);
  return toISO(d);
}
function daysBetween(from, to) {
  const a = fromISO(from).getTime();
  const b = fromISO(to).getTime();
  return Math.round((b - a) / 864e5);
}
function weekdayIndex(iso) {
  return (fromISO(iso).getDay() + 6) % 7;
}
function weekStart(iso) {
  return addDays(iso, -weekdayIndex(iso));
}
function weekEnd(iso) {
  return addDays(weekStart(iso), 6);
}
function weekDates(iso) {
  const start = weekStart(iso);
  return Array.from({ length: 7 }, (_, i) => addDays(start, i));
}
function isSunday(iso) {
  return weekdayIndex(iso) === 6;
}
function monthKey(iso) {
  return iso.slice(0, 7);
}
function monthStart(iso) {
  return `${iso.slice(0, 7)}-01`;
}
function daysInMonth(iso) {
  const [y, m] = iso.split("-").map(Number);
  return new Date(y, m, 0, 12).getDate();
}
function lastDayOfMonth(iso) {
  const [y, m] = iso.split("-").map(Number);
  return `${y}-${pad2(m)}-${pad2(new Date(y, m, 0, 12).getDate())}`;
}
function isLastDayOfMonth(iso) {
  return iso === lastDayOfMonth(iso);
}
function shiftMonth(iso, amount) {
  const [y, m, d] = iso.split("-").map(Number);
  const target = new Date(y, m - 1 + amount, 1, 12);
  const ty = target.getFullYear();
  const tm = target.getMonth() + 1;
  const last = new Date(ty, tm, 0, 12).getDate();
  return `${ty}-${pad2(tm)}-${pad2(Math.min(d, last))}`;
}
function formatMonthDay(iso) {
  const [, m, d] = iso.split("-").map(Number);
  return `${m}\u6708${d}\u65E5`;
}
function formatShort(iso) {
  const [, m, d] = iso.split("-").map(Number);
  return `${m}/${d}`;
}
function formatDot(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return `${y}.${pad2(m)}.${pad2(d)}`;
}
function formatFullCN(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return `${y}\u5E74${m}\u6708${d}\u65E5`;
}
function formatWeekRange(start, end) {
  const [sy, sm, sd] = start.split("-").map(Number);
  const [ey, em, ed] = end.split("-").map(Number);
  if (sy === ey) {
    return `${sy}\u5E74${sm}\u6708${sd}\u65E5 \u2013 ${em}\u6708${ed}\u65E5`;
  }
  return `${sy}\u5E74${sm}\u6708${sd}\u65E5 \u2013 ${ey}\u5E74${em}\u6708${ed}\u65E5`;
}
function formatWeekRangeShort(start, end) {
  const [, sm, sd] = start.split("-").map(Number);
  const [, em, ed] = end.split("-").map(Number);
  return `${sm}.${sd} \u2013 ${em}.${ed}`;
}
function formatMonthCN(iso) {
  const [y, m] = iso.split("-").map(Number);
  return `${y}\u5E74${m}\u6708`;
}
function getMonthGrid(iso) {
  const first = monthStart(iso);
  const offset = weekdayIndex(first);
  const total = daysInMonth(first);
  const cells = [];
  for (let i = 0; i < offset; i++) cells.push(null);
  for (let d = 1; d <= total; d++) cells.push(`${first.slice(0, 8)}${pad2(d)}`);
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}
function dateRange(from, to) {
  const out = [];
  const count = daysBetween(from, to);
  for (let i = 0; i <= count; i++) out.push(addDays(from, i));
  return out;
}

// src/knowledge.ts
var STUDY_ANCHOR_MONDAY = "2024-01-01";
var SYSTEMS = [
  {
    id: "sys01",
    chapter: 1,
    name: "\u513F\u7AE5\u4FDD\u5065",
    file: "\u89C4\u57F9-\u7B2C01\u7AE0-\u513F\u7AE5\u4FDD\u5065.md",
    points: [
      {
        id: "c01p01",
        title: "\u513F\u7AE5\u4FDD\u5065\u7684\u8BC4\u4EF7\u6307\u6807",
        summary: "\u4F53\u683C\u751F\u957F\u5E38\u7528\u4F53\u91CD/\u5E74\u9F84\u3001\u8EAB\u9AD8\uFF08\u957F\uFF09/\u5E74\u9F84\u3001\u4F53\u91CD/\u8EAB\u9AD8\uFF08\u957F\uFF09\u8BC4\u4EF7\uFF1B\u795E\u7ECF\u5FC3\u7406\u884C\u4E3A\u53D1\u80B2\u5219\u7528\u53D1\u80B2\u91CF\u8868\u7EFC\u5408\u8BC4\u4F30\uFF0C\u4E24\u8005\u7ED3\u5408\u5224\u65AD\u513F\u7AE5\u7684\u751F\u957F\u4E0E\u53D1\u80B2\u6C34\u5E73\u3002",
        heading: "\u7B2C\u4E00\u8282\u6982"
      },
      {
        id: "c01p02",
        title: "\u8425\u517B\u4E0D\u826F\u7684\u6CBB\u7597\u539F\u5219",
        summary: "\u8425\u517B\u4E0D\u826F\u662F\u86CB\u767D\u8D28\u548C\uFF08\u6216\uFF09\u603B\u80FD\u91CF\u957F\u671F\u6444\u5165\u4E0D\u8DB3\u6240\u81F4\u3002\u6CBB\u7597\u4EE5\u5FAA\u5E8F\u6E10\u8FDB\u3001\u7F13\u6162\u589E\u52A0\u8425\u517B\u548C\u70ED\u91CF\u4E3A\u539F\u5219\uFF0C\u540C\u65F6\u52A0\u5F3A\u62A4\u7406\u3001\u6CBB\u7597\u5E76\u53D1\u75C7\u5E76\u957F\u671F\u968F\u8BBF\u3002",
        heading: "\u7B2C\u4E8C\u8282\u8425\u517B\u4E0D\u826F"
      },
      {
        id: "c01p03",
        title: "\u950C\u7F3A\u4E4F\u75C7\u7684\u5178\u578B\u8868\u73B0",
        summary: "\u957F\u671F\u7F3A\u950C\u53EF\u81F4\u751F\u957F\u8FDF\u7F13\u3001\u5473\u89C9\u8FDF\u949D\u3001\u98DF\u6B32\u5DEE\u3001\u76AE\u708E\u3001\u4F24\u53E3\u6108\u5408\u4E0D\u826F\u53CA\u53CD\u590D\u547C\u5438\u9053\u548C\u6D88\u5316\u9053\u611F\u67D3\uFF1B\u8865\u950C\u6709\u52A9\u4E8E\u6539\u5584\u751F\u957F\u5E76\u51CF\u5C11\u8179\u6CFB\u3001\u80BA\u708E\u7B49\u611F\u67D3\u3002",
        heading: "\u7B2C\u4E09\u8282\u950C\u7F3A\u4E4F\u75C7"
      },
      {
        id: "c01p04",
        title: "\u950C\u7F3A\u4E4F\u75C7\u5982\u4F55\u7EFC\u5408\u5224\u65AD",
        summary: "\u8840\u6E05\u950C\u654F\u611F\u6027\u6709\u9650\uFF0C\u8F7B\u5EA6\u7F3A\u4E4F\u65F6\u4ECD\u53EF\u6B63\u5E38\u3002\u9700\u7ED3\u5408\u9AD8\u5371\u56E0\u7D20\u3001\u81B3\u98DF\u8C03\u67E5\u3001\u4E34\u5E8A\u8868\u73B0\u3001\u8840\u6E05\u950C\u53CA\u8865\u950C\u540E\u7684\u53CD\u5E94\u7EFC\u5408\u5224\u65AD\uFF1B\u6CBB\u7597\u4EE5\u53BB\u9664\u75C5\u56E0\u3001\u5E73\u8861\u81B3\u98DF\u548C\u8865\u950C\u4E3A\u4E3B\u3002",
        heading: "\u7B2C\u4E09\u8282\u950C\u7F3A\u4E4F\u75C7"
      },
      {
        id: "c01p05",
        title: "ADHD\u7684\u6838\u5FC3\u75C7\u72B6\u4E0E\u5206\u578B",
        summary: "12\u5C81\u524D\u8D77\u75C5\uFF0C\u6838\u5FC3\u4E3A\u6301\u7EED\u7684\u6CE8\u610F\u7F3A\u9677\u548C\uFF08\u6216\uFF09\u591A\u52A8-\u51B2\u52A8\uFF0C\u75C7\u72B6\u5B58\u5728\u4E8E\u591A\u4E2A\u73AF\u5883\u5E76\u9020\u6210\u793E\u4F1A\u529F\u80FD\u635F\u5BB3\u3002\u5206\u4E3A\u6CE8\u610F\u7F3A\u9677\u4E3A\u4E3B\u578B\u3001\u591A\u52A8/\u51B2\u52A8\u4E3A\u4E3B\u578B\u548C\u6DF7\u5408\u578B\u3002",
        heading: "\u7B2C\u56DB\u8282 \u6CE8\u610F\u7F3A\u9677\u591A\u52A8\u969C\u788D"
      },
      {
        id: "c01p06",
        title: "\u7EF4\u751F\u7D20D\u8425\u517B\u72B6\u51B5\u600E\u4E48\u8BC4\u4F30",
        summary: "\u8840\u6E0525-(OH)D\u662F\u53CD\u6620\u673A\u4F53\u7EF4\u751F\u7D20D\u8425\u517B\u72B6\u51B5\u7684\u6700\u4F73\u6307\u6807\u3002\u513F\u7AE5\u9752\u5C11\u5E74\u662F\u7EF4\u751F\u7D20D\u7F3A\u4E4F\u7684\u9AD8\u5371\u4EBA\u7FA4\uFF0C\u9884\u9632\u5F3A\u8C03\u6237\u5916\u6D3B\u52A8\uFF0C\u5E76\u5BF9\u9AD8\u5371\u4EBA\u7FA4\u8865\u5145\u7EF4\u751F\u7D20D\u3002",
        heading: "\u7B2C\u4E94\u8282\u8425\u517B\u6027\u7EF4\u751F\u7D20D\u7F3A\u4E4F\u4E0E"
      },
      {
        id: "c01p07",
        title: "\u4F5D\u507B\u75C5\u6D3B\u52A8\u671FX\u7EBF\u7279\u5F81",
        summary: "\u6D3B\u52A8\u671F\u4F5D\u507B\u75C5\u957F\u9AA8\u5E72\u9ABA\u7AEF\u4E34\u65F6\u9499\u5316\u5E26\u6D88\u5931\u3001\u5E72\u9ABA\u7AEF\u589E\u5BBD\uFF0C\u5448\u6BDB\u5237\u72B6\u6216\u676F\u53E3\u72B6\uFF0C\u9AA8\u9ABA\u8F6F\u9AA8\u76D8\u52A0\u5BBD\uFF1B\u957F\u9AA8\u5E72\u9ABA\u7AEFX\u7EBF\u6539\u53D8\u5BF9\u4F5D\u507B\u75C5\u8BCA\u65AD\u6709\u51B3\u5B9A\u610F\u4E49\u3002",
        heading: "\u7B2C\u4E94\u8282\u8425\u517B\u6027\u7EF4\u751F\u7D20D\u7F3A\u4E4F\u4E0E"
      },
      {
        id: "c01p08",
        title: "\u513F\u7AE5\u8D2B\u8840\u7684\u8840\u7EA2\u86CB\u767D\u6807\u51C6",
        summary: "\u6D77\u62D40\u7C73\u65F6\uFF0CWHO\u6807\u51C6\uFF1A6\u4E2A\u6708\uFF5E6\u5C81Hb<110 g/L\u30016\uFF5E14\u5C81Hb<120 g/L\u4E3A\u8D2B\u8840\uFF1B\u6D77\u62D4\u6BCF\u5347\u9AD81000\u7C73\uFF0C\u8840\u7EA2\u86CB\u767D\u7EA6\u4E0A\u53474%\u3002",
        heading: "\u7B2C\u516D\u8282\u8D2B"
      },
      {
        id: "c01p09",
        title: "\u9057\u5C3F\u75C7\u7684\u8BCA\u65AD\u4E0E\u6CBB\u7597",
        summary: "5\u5C81\u4EE5\u540E\u4ECD\u7761\u7720\u4E2D\u4E0D\u81EA\u4E3B\u6392\u5C3F\uFF1B5\uFF5E10\u5C81\u6BCF\u6708\u22652\u6B21\u3001>10\u5C81\u6BCF\u6708\u22651\u6B21\u53EF\u8BCA\u65AD\u3002\u6CBB\u7597\u5305\u62EC\u884C\u4E3A\u6CBB\u7597\u3001\u89C9\u9192\u8BAD\u7EC3\u3001\u836F\u7269\u6CBB\u7597\u3001\u9488\u7078\u548C\u751F\u7269\u53CD\u9988\u7B49\u3002",
        heading: "\u7B2C\u4E03\u8282 \u9057 \u5C3F \u75C7"
      },
      {
        id: "c01p10",
        title: "\u513F\u7AE5\u80A5\u80D6\u7684\u5E72\u9884\u539F\u5219",
        summary: "\u957F\u671F\u80FD\u91CF\u6444\u5165\u8D85\u8FC7\u6D88\u8017\u4F7F\u8102\u80AA\u8FC7\u591A\uFF0C95%\u4E3A\u5355\u7EAF\u6027\u80A5\u80D6\u3002\u6CBB\u7597\u4EE5\u996E\u98DF\u63A7\u5236\u3001\u8FD0\u52A8\u5E72\u9884\u3001\u884C\u4E3A\u77EB\u6B63\u76F8\u7ED3\u5408\uFF0C\u4EE5\u4E0D\u59A8\u788D\u6B63\u5E38\u751F\u957F\u53D1\u80B2\u4E3A\u524D\u63D0\uFF0C\u513F\u7AE5\u4E0D\u5B9C\u4F7F\u7528\u6210\u4EBA\u51CF\u91CD\u836F\u7269\u6216\u624B\u672F\u3002",
        heading: "\u7B2C\u516B\u8282\u80A5\u4E00\u80D6 \u75C5"
      }
    ]
  },
  {
    id: "sys02",
    chapter: 2,
    name: "\u5C0F\u513F\u5371\u91CD\u75C5",
    file: "\u89C4\u57F9-\u7B2C02\u7AE0-\u5C0F\u513F\u5371\u91CD\u75C5.md",
    points: [
      {
        id: "c02p01",
        title: "\u513F\u7AE5\u5FC3\u80BA\u590D\u82CF\u5173\u952E\u53C2\u6570",
        summary: "\u80F8\u5916\u6309\u538B\u9891\u7387\u81F3\u5C11100\u6B21/\u5206\uFF0C\u6DF1\u5EA6\u4E3A\u80F8\u5ED3\u524D\u540E\u5F841/3\u4EE5\u4E0A\uFF1B\u5355\u4EBA\u590D\u82CF\u6309\u538B:\u901A\u6C14=30:2\uFF0C\u53CC\u4EBA=15:2\u3002\u5EFA\u7ACB\u9AD8\u7EA7\u6C14\u9053\u540E\u6301\u7EED\u6309\u538B100\u6B21/\u5206\uFF0C\u901A\u6C148\uFF5E10\u6B21/\u5206\u3002",
        heading: "\u7B2C\u4E8C\u8282 \u5FC3\u80BA\u590D \u82CF"
      },
      {
        id: "c02p02",
        title: "\u4F55\u65F6\u5F00\u59CB\u80F8\u5916\u6309\u538B",
        summary: "\u5C0F\u513F\u5FC3\u640F\u547C\u5438\u9AA4\u505C\u591A\u7EE7\u53D1\u4E8E\u547C\u5438\u3001\u5FAA\u73AF\u8870\u7AED\uFF0C\u9075\u5FAAC-A-B\u987A\u5E8F\u3002\u6709\u8109\u640F\u4E14>60\u6B21/\u5206\u4EC5\u4EBA\u5DE5\u547C\u5438\uFF1B\u672A\u89E6\u53CA\u8109\u640F\u6216\u8109\u7387<60\u6B21/\u5206\uFF0C\u7ACB\u5373\u80F8\u5916\u5FC3\u810F\u6309\u538B\u3002",
        heading: "\u7B2C\u4E8C\u8282 \u5FC3\u80BA\u590D \u82CF"
      },
      {
        id: "c02p03",
        title: "\u91CD\u75C7\u54EE\u5598\u7684\u8BC6\u522B\u4E0E\u5904\u7406",
        summary: "\u91CD\u75C7\u54EE\u5598\u6307\u5E38\u89C4\u652F\u6C14\u7BA1\u8212\u5F20\u5242\u65E0\u6548\u3001\u8FDB\u884C\u6027\u547C\u5438\u7A98\u8FEB\u751A\u81F3\u547C\u5438\u8870\u7AED\u3002\u5C11\u6570\u53EF\u5448\u201C\u9759\u9ED8\u80BA\u201D\uFF08\u547C\u5438\u97F3\u548C\u54EE\u9E23\u97F3\u6781\u5F31\uFF09\uFF0C\u9700\u4E25\u5BC6\u76D1\u62A4\u3001\u7F13\u89E3\u6C14\u9053\u963B\u585E\u3001\u7EA0\u6B63\u7F3A\u6C27\u5E76\u63A7\u5236\u6C14\u9053\u708E\u75C7\u3002",
        heading: "\u7B2C\u4E09\u8282\u91CD\u75C7\u54EE\u5598"
      },
      {
        id: "c02p04",
        title: "\u6025\u6027\u9885\u5185\u9AD8\u538B\u7684\u6025\u6551\u539F\u5219",
        summary: "\u513F\u7AE5\u9885\u5185\u9AD8\u538B\u4EE5\u611F\u67D3\u6240\u81F4\u8111\u6C34\u80BF\u5E38\u89C1\u3002\u5148\u8BC4\u4F30\u5E76\u7A33\u5B9A\u6C14\u9053\u3001\u547C\u5438\u3001\u5FAA\u73AF\uFF0C\u53CA\u65F6\u8BC6\u522B\u8111\u759D\u5E76\u7D27\u6025\u964D\u9885\u538B\uFF0C\u540C\u65F6\u79EF\u6781\u63A7\u5236\u8BF1\u56E0\u548C\u75C5\u56E0\u6CBB\u7597\u3002",
        heading: "\u7B2C\u56DB\u8282 \u6025\u6027\u9885\u5185\u9AD8\u538B"
      },
      {
        id: "c02p05",
        title: "\u60CA\u53A5\u6301\u7EED\u72B6\u6001\u7684\u5904\u7406\u65F6\u673A",
        summary: "\u60CA\u53A5\u53D1\u4F5C\u6301\u7EED5\u5206\u949F\u4EE5\u4E0A\u53EF\u80FD\u9020\u6210\u6025\u6027\u8111\u635F\u4F24\uFF0C\u5E94\u6309\u60CA\u53A5\u6301\u7EED\u72B6\u6001\u5904\u7406\u3002\u603B\u4F53\u539F\u5219\u662F\u63A7\u5236\u60CA\u53A5\u53D1\u4F5C\u3001\u9632\u6B62\u590D\u53D1\uFF0C\u5E76\u9632\u6CBB\u8111\u6C34\u80BF\u548C\u9885\u5185\u9AD8\u538B\u3002",
        heading: "\u7B2C\u4E94\u8282 \u60CA"
      },
      {
        id: "c02p06",
        title: "\u547C\u5438\u8870\u7AED\u7684\u8840\u6C14\u6807\u51C6",
        summary: "\u2160\u578B\u547C\u5438\u8870\u7AED\u4EE5\u4F4E\u6C27\u4E3A\u4E3B\uFF1APaO\u2082<50 mmHg\uFF1B\u2161\u578B\u4E3A\u4F4E\u6C27\u4F34\u9AD8\u78B3\u9178\u8840\u75C7\uFF1APaO\u2082<50 mmHg\u4E14PaCO\u2082>50 mmHg\u3002\u5438\u6C27\u65F6PaO\u2082\u53EF\u4E0D\u4F4E\uFF0C\u9700\u7ED3\u5408\u4E34\u5E8A\u548CPaCO\u2082\u5224\u65AD\u3002",
        heading: "\u7B2C\u516D\u8282 \u6025\u6027\u547C\u5438\u8870\u7AED"
      },
      {
        id: "c02p07",
        title: "ARDS\u7684\u8BCA\u65AD\u4E0E\u901A\u6C14\u539F\u5219",
        summary: "ARDS\u4EE5\u8FDB\u884C\u6027\u547C\u5438\u56F0\u96BE\u548C\u987D\u56FA\u6027\u4F4E\u6C27\u8840\u75C7\u4E3A\u7279\u5F81\uFF0CPaO\u2082/FiO\u2082\u662F\u91CD\u8981\u8BCA\u65AD\u6307\u6807\u3002\u673A\u68B0\u901A\u6C14\u91C7\u7528\u5C0F\u6F6E\u6C14\u91CF\u548C\u80BA\u4FDD\u62A4\u901A\u6C14\u7B56\u7565\uFF0C\u5E76\u91CD\u89C6\u539F\u53D1\u75C5\u53CA24\u5C0F\u65F6\u5185\u7684ICU\u6551\u6CBB\u3002",
        heading: "\u7B2C\u4E03\u8282 \u6025\u6027\u547C\u5438\u7A98\u8FEB\u7EFC\u5408\u5F81"
      },
      {
        id: "c02p08",
        title: "\u8113\u6BD2\u6027\u4F11\u514B\u7684\u65E9\u671F\u8BC6\u522B",
        summary: "\u513F\u7AE5\u8113\u6BD2\u6027\u4F11\u514B\u65E9\u671F\u5E38\u4E0D\u51FA\u73B0\u4F4E\u8840\u538B\uFF0C\u4F4E\u8840\u538B\u662F\u5931\u4EE3\u507F\u8868\u73B0\u3002\u611F\u67D3\u60A3\u513F\u51FA\u73B0\u4E0D\u660E\u539F\u56E0\u5FC3\u7387\u589E\u5FEB\u3001\u547C\u5438\u6027\u78B1\u4E2D\u6BD2\u3001\u6BDB\u7EC6\u8840\u7BA1\u518D\u5145\u76C8\u65F6\u95F4\u5EF6\u957F\u3001\u56DB\u80A2\u51C9\u65F6\u5E94\u8B66\u60D5\uFF0C\u5C3D\u65E9\u6DB2\u4F53\u590D\u82CF\u5E76\u7528\u6709\u6548\u6297\u751F\u7D20\u3002",
        heading: "\u7B2C\u516B\u8282 \u8113\u6BD2\u6027\u4F11\u514B"
      },
      {
        id: "c02p09",
        title: "\u6025\u6027\u80BE\u635F\u4F24\u7684\u8BCA\u65AD\u9608\u503C",
        summary: "AKI\u630748\u5C0F\u65F6\u5185\u8840\u808C\u9150\u4E0A\u5347\u226526.5 \u03BCmol/L\u6216\u8F83\u57FA\u7840\u503C\u5347\u9AD8\u226550%\uFF1B\u5C11\u5C3F\u4E3A\u5C3F\u91CF<1 ml/(kg\xB7h)\uFF0C\u65E0\u5C3F<0.5 ml/(kg\xB7h)\u3002\u513F\u7AE5\u5371\u91CDAKI\u534A\u6570\u4EE5\u4E0A\u4E0E\u8113\u6BD2\u75C7\u76F8\u5173\u3002",
        heading: "\u7B2C\u4E5D\u8282 \u6025\u6027\u80BE\u8870\u7AED"
      },
      {
        id: "c02p10",
        title: "MODS\u7684\u6982\u5FF5\u4E0E\u9884\u540E",
        summary: "\u4E25\u91CD\u521B\u4F24\u3001\u611F\u67D3\u3001\u4F11\u514B\u7B49\u6025\u6027\u6253\u51FB24\u5C0F\u65F6\u540E\uFF0C\u540C\u65F6\u6216\u5E8F\u8D2F\u51FA\u73B0\u22652\u4E2A\u5668\u5B98\u529F\u80FD\u969C\u788D\u5373MODS\u3002\u80BA\u3001\u5FAA\u73AF\u3001\u80BE\u6700\u5E38\u53D7\u7D2F\uFF0C\u8870\u7AED\u5668\u5B98\u8D8A\u591A\u75C5\u6B7B\u7387\u8D8A\u9AD8\u3002",
        heading: "\u7B2C\u5341\u8282"
      },
      {
        id: "c02p11",
        title: "\u6709\u673A\u78F7\u4E2D\u6BD2\u7684\u8BC6\u522B\u4E0E\u6025\u6551",
        summary: "\u7F29\u77B3\u3001\u5927\u6C57\u6D41\u6D8E\u3001\u808C\u675F\u9707\u98A4\u662F\u76F8\u5BF9\u7279\u5F02\u7684\u4E09\u5927\u4F53\u5F81\uFF0C\u5168\u8840\u80C6\u78B1\u916F\u9176\u6D3B\u529B\u6D4B\u5B9A\u6709\u52A9\u8BCA\u65AD\u548C\u5206\u5EA6\u3002\u5E94\u7ACB\u5373\u8131\u79BB\u73B0\u573A\u3001\u53BB\u6C61\u67D3\uFF0C\u65E9\u671F\u8DB3\u91CF\u4F7F\u7528\u80C6\u78B1\u916F\u9176\u590D\u80FD\u5242\u5E76\u9002\u91CF\u7528\u963F\u6258\u54C1\u3002",
        heading: "\u7B2C\u5341\u4E00\u8282 \u6709\u673A\u78F7\u519C\u836F\u4E2D\u6BD2"
      }
    ]
  },
  {
    id: "sys03",
    chapter: 3,
    name: "\u65B0\u751F\u513F\u75BE\u75C5",
    file: "\u89C4\u57F9-\u7B2C03\u7AE0-\u65B0\u751F\u513F\u75BE\u75C5.md",
    points: [
      {
        id: "c03p01",
        title: "\u65B0\u751F\u513F\u590D\u82CF\u7684\u5FEB\u901F\u8BC4\u4F30",
        summary: "\u51FA\u751F\u65F6\u5FEB\u901F\u8BC4\u4F30\u56DB\u9879\uFF1A\u662F\u5426\u8DB3\u6708\u3001\u7F8A\u6C34\u662F\u5426\u6E05\u4EAE\u3001\u6709\u65E0\u547C\u5438\u6216\u54ED\u58F0\u3001\u808C\u5F20\u529B\u662F\u5426\u6B63\u5E38\u3002Apgar\u8BC4\u5206\u4E0D\u7528\u4E8E\u51B3\u5B9A\u662F\u5426\u9700\u8981\u590D\u82CF\u6216\u91C7\u7528\u54EA\u4E9B\u590D\u82CF\u6B65\u9AA4\u3002",
        heading: "\u7B2C\u4E8C\u8282 \u65B0\u751F\u513F\u5BA4\u606F\u590D\u82CF"
      },
      {
        id: "c03p02",
        title: "\u521D\u6B65\u590D\u82CF\u4E94\u6B65\u4E0E\u518D\u8BC4\u4F30",
        summary: "\u521D\u6B65\u590D\u82CF\u5305\u62EC\u4FDD\u6696\u3001\u6446\u6B63\u4F53\u4F4D\u3001\u6E05\u7406\u6C14\u9053\u3001\u64E6\u5E72\u5168\u8EAB\u3001\u7ED9\u4E88\u523A\u6FC0\uFF0C\u987A\u5E8F\u4E0D\u80FD\u98A0\u5012\uFF0C\u5E94\u5728\u51FA\u751F30\u79D2\u5185\u5B8C\u6210\uFF1B\u590D\u82CF\u4E2D\u53CD\u590D\u8BC4\u4F30\u5FC3\u7387\u3001\u547C\u5438\u548C\u6C27\u9971\u548C\u5EA6\uFF0C\u5FC3\u7387\u6700\u5173\u952E\u3002",
        heading: "\u7B2C\u4E8C\u8282 \u65B0\u751F\u513F\u5BA4\u606F\u590D\u82CF"
      },
      {
        id: "c03p03",
        title: "HIE\u7684\u8BCA\u65AD\u4E0E\u652F\u6301\u6CBB\u7597",
        summary: "\u6709\u56F4\u751F\u671F\u7F3A\u6C27\u53F2\uFF0C\u751F\u540E\u51FA\u73B0\u795E\u7ECF\u7CFB\u7EDF\u75C7\u72B6\u4F53\u5F81\uFF0C\u5F71\u50CF\u5B66\u793A\u8111\u6C34\u80BF\u3001\u9885\u5185\u51FA\u8840\u6216\u6897\u6B7B\u53EF\u8BCA\u65AD\u3002\u6CBB\u7597\u5305\u62EC\u7EF4\u6301\u901A\u6C14\u704C\u6CE8\u3001\u8840\u7CD6\u7EF4\u6301\u6B63\u5E38\u9AD8\u503C\uFF08\u7EA65.0 mmol/L\uFF09\u3001\u63A7\u5236\u60CA\u53A5\u548C\u964D\u4F4E\u9885\u5185\u538B\u7B49\u3002",
        heading: "\u7B2C\u4E09\u8282 \u65B0\u751F\u513F\u7F3A\u6C27\u7F3A\u8840\u6027\u8111\u75C5"
      },
      {
        id: "c03p04",
        title: "\u65B0\u751F\u513F\u9885\u5185\u51FA\u8840\u7684\u5F71\u50CF\u9009\u62E9",
        summary: "\u65E9\u4EA7\u3001\u7A92\u606F\u3001\u4EA7\u4F24\u662F\u9AD8\u5371\u56E0\u7D20\u3002\u5934\u9885B\u8D85\u5BF9\u8111\u5BA4\u5468\u56F4-\u8111\u5BA4\u5185\u51FA\u8840\u5206\u8FA8\u7387\u9AD8\uFF0C\u5E94\u4F5C\u4E3A\u9996\u9009\uFF0C\u751F\u540E3\uFF5E7\u5929\u68C0\u67E5\u5E76\u52A8\u6001\u76D1\u6D4B\uFF1BCT/MRI\u53EF\u8FDB\u4E00\u6B65\u660E\u786E\u51FA\u8840\u90E8\u4F4D\u548C\u8303\u56F4\u3002",
        heading: "\u7B2C\u56DB\u8282\u9885\u5185\u51FA\u8840"
      },
      {
        id: "c03p05",
        title: "RDS\u7684\u7279\u70B9\u4E0E\u8BCA\u65AD",
        summary: "RDS\u7531\u80BA\u8868\u9762\u6D3B\u6027\u7269\u8D28\uFF08PS\uFF09\u7F3A\u4E4F\u5F15\u8D77\uFF0C\u591A\u89C1\u4E8E\u65E9\u4EA7\u513F\uFF0C\u751F\u540E\u4E0D\u4E45\u51FA\u73B0\u8FDB\u884C\u6027\u52A0\u91CD\u7684\u547C\u5438\u7A98\u8FEB\uFF1B\u82E5\u547C\u5438\u56F0\u96BE\u8D85\u8FC712\u5C0F\u65F6\u624D\u51FA\u73B0\u4E00\u822C\u4E0D\u8003\u8651\u3002\u80F8\u7247\u662F\u786E\u8BCA\u6700\u4F73\u624B\u6BB5\uFF0C\u6CBB\u7597\u5F3A\u8C03PS\u66FF\u4EE3\u548C\u547C\u5438\u652F\u6301\u3002",
        heading: "\u7B2C\u4E94\u8282\u65B0\u751F\u513F\u547C\u5438\u7A98\u8FEB\u7EFC\u5408\u5F81"
      },
      {
        id: "c03p06",
        title: "\u80CE\u7CAA\u5438\u5165\u7EFC\u5408\u5F81\u7684\u8BC6\u522B",
        summary: "\u8BCA\u65AD\u5FC5\u5907\u6761\u4EF6\u662F\u5206\u5A29\u65F6\u7F8A\u6C34\u6DF7\u80CE\u7CAA\uFF0C\u751F\u540E\u51FA\u73B0\u547C\u5438\u7A98\u8FEB\uFF0C\u591A\u89C1\u4E8E\u8DB3\u6708\u513F\u6216\u8FC7\u671F\u4EA7\u513F\u3002\u75C5\u60C5\u8FDB\u884C\u6027\u52A0\u91CD\u3001\u7B26\u5408\u6307\u5F81\u65F6\u5C3D\u65E9\u673A\u68B0\u901A\u6C14\uFF1B\u6301\u7EED\u4E25\u91CD\u9752\u7D2B\u9700\u8B66\u60D5PPHN\u3002",
        heading: "\u7B2C\u516D\u8282 \u80CE\u7CAA\u5438\u4EBA\u7EFC\u5408\u5F81"
      },
      {
        id: "c03p07",
        title: "ABO\u6EB6\u8840\u75C5\u7684\u7279\u70B9",
        summary: "ABO\u8840\u578B\u4E0D\u5408\u6EB6\u8840\u75C5\u6700\u5E38\u89C1\u4E8EO\u578B\u6BCD\u4EB2\u3001A\u578B\u6216B\u578B\u65B0\u751F\u513F\uFF0C\u9EC4\u75B8\u51FA\u73B0\u65E9\u3001\u8FDB\u5C55\u5FEB\uFF0C\u4F46\u603B\u4F53\u8F83Rh\u6EB6\u8840\u8F7B\u3002\u6CBB\u7597\u5305\u62EC\u5149\u7597\u3001\u767D\u86CB\u767D\u3001\u9759\u8109\u4E19\u79CD\u7403\u86CB\u767D\uFF0C\u4E25\u91CD\u8005\u6362\u8840\u3002",
        heading: "\u7B2C\u516B\u8282"
      },
      {
        id: "c03p08",
        title: "\u65B0\u751F\u513F\u8D25\u8840\u75C7\u7684\u65E9\u53D1\u4E0E\u665A\u53D1",
        summary: "\u8DB3\u6708\u513F\u65E9\u53D1\u8D25\u8840\u75C7\u5728\u751F\u540E<7\u5929\u53D1\u75C5\uFF08\u65E9\u4EA7\u513F<72\u5C0F\u65F6\uFF09\uFF0C\u591A\u4E0E\u6BCD\u4EB2\u4EA7\u9053\u53CA\u56F4\u751F\u56E0\u7D20\u6709\u5173\uFF1B\u665A\u53D1\u22657\u5929\uFF0C\u591A\u4E0E\u9662\u5185\u6216\u793E\u533A\u611F\u67D3\u6709\u5173\u3002\u65E9\u671F\u75C7\u72B6\u4E0D\u5178\u578B\uFF0C\u53EF\u4EC5\u8868\u73B0\u4E3A\u9EC4\u75B8\u52A0\u6DF1\uFF0C\u8840\u57F9\u517B\u662F\u786E\u8BCA\u5173\u952E\u3002",
        heading: "\u7B2C\u5341\u8282\u65B0\u751F\u513F\u8D25\u8840\u75C7"
      },
      {
        id: "c03p09",
        title: "NEC\u7684\u6838\u5FC3\u8981\u70B9",
        summary: "NEC\u662F\u65E9\u4EA7\u513F\u5E38\u89C1\u6D88\u5316\u6025\u75C7\uFF0C\u65E9\u4EA7\u662F\u6700\u91CD\u8981\u5371\u9669\u56E0\u7D20\u3002\u4EE5\u8179\u80C0\u3001\u5455\u5410\u3001\u8179\u6CFB\u3001\u4FBF\u8840\u4E3A\u4E3B\u8981\u8868\u73B0\uFF0CX\u7EBF\u662F\u786E\u8BCA\u91CD\u8981\u6761\u4EF6\uFF0C\u5178\u578B\u53EF\u89C1\u80A0\u58C1\u56CA\u6837\u79EF\u6C14\u3002",
        heading: "\u7B2C\u5341\u4E00\u8282\u65B0\u751F\u513F\u574F\u6B7B\u6027\u5C0F\u80A0\u7ED3\u80A0\u708E"
      },
      {
        id: "c03p10",
        title: "\u65B0\u751F\u513F\u4F4E\u8840\u7CD6\u7684\u8BCA\u65AD\u4E0E\u5904\u7406",
        summary: "\u4E0D\u8BBA\u80CE\u9F84\u548C\u65E5\u9F84\uFF0C\u5168\u8840\u8840\u7CD6<2.2 mmol/L\u8BCA\u65AD\u4F4E\u8840\u7CD6\uFF0C<2.6 mmol/L\u4E3A\u9700\u4E34\u5E8A\u5904\u7406\u7684\u754C\u9650\u503C\u3002\u65E9\u4EA7\u513F\u3001\u5C0F\u4E8E\u80CE\u9F84\u513F\u3001\u7CD6\u5C3F\u75C5\u6BCD\u4EB2\u513F\u7B49\u9AD8\u5371\u513F\u751F\u540E1\u5C0F\u65F6\u5185\u5E94\u7B5B\u67E5\u8840\u7CD6\uFF0C\u53CA\u65F6\u5582\u5976\u6216\u9759\u8109\u8865\u7CD6\u3002",
        heading: "\u7B2C\u5341\u4E94\u8282"
      },
      {
        id: "c03p11",
        title: "\u65B0\u751F\u513F\u6C27\u7597\u7684\u76EE\u6807\u4E0E\u98CE\u9669",
        summary: "\u4F4E\u6C27\u8840\u75C7\u662F\u7528\u6C27\u6307\u5F81\u3002\u65E9\u4EA7\u513F\u6C27\u7597\u76EE\u6807\u901A\u5E38\u4E3APaO\u2082 50\uFF5E70 mmHg\u3001SpO\u2082 85%\uFF5E95%\uFF1B\u8FC7\u5EA6\u7528\u6C27\u53EF\u589E\u52A0\u65E9\u4EA7\u513F\u89C6\u7F51\u819C\u75C5\uFF08ROP\uFF09\u548C\u652F\u6C14\u7BA1\u80BA\u53D1\u80B2\u4E0D\u826F\u98CE\u9669\uFF0C\u5E94\u6301\u7EED\u76D1\u6D4B\u3002",
        heading: "\u7B2C\u5341\u4E03\u8282 \u65B0\u751F\u513F\u6C27\u7597"
      }
    ]
  },
  {
    id: "sys04",
    chapter: 4,
    name: "\u4F20\u67D3\u6027\u53CA\u5BC4\u751F\u866B\u75BE\u75C5",
    file: "\u89C4\u57F9-\u7B2C04\u7AE0-\u4F20\u67D3\u6027\u53CA\u5BC4\u751F\u866B\u6027\u75BE\u75C5.md",
    points: [
      {
        id: "c04p01",
        title: "\u9EBB\u75B9\u7684\u4E34\u5E8A\u8BC6\u522B\u4E0E\u9694\u79BB",
        summary: "\u524D\u9A71\u671F\u6709\u53D1\u70ED\u3001\u6D41\u6D95\u3001\u54B3\u55FD\u3001\u7ED3\u819C\u5145\u8840\u53CA\u9EBB\u75B9\u9ECF\u819C\u6591\uFF0C\u968F\u540E\u51FA\u73B0\u6591\u4E18\u75B9\u3002\u65E0\u5E76\u53D1\u75C7\u9694\u79BB\u81F3\u51FA\u75B9\u540E5\u5929\uFF0C\u5408\u5E76\u80BA\u708E\u8005\u5EF6\u957F\u81F3\u51FA\u75B9\u540E10\u5929\uFF1B\u6CBB\u7597\u4EE5\u5BF9\u75C7\u652F\u6301\u548C\u9632\u6CBB\u5E76\u53D1\u75C7\u4E3A\u4E3B\u3002",
        heading: "\u7B2C\u4E8C\u8282\u9EBB"
      },
      {
        id: "c04p02",
        title: "\u98CE\u75B9\u4E0E\u5148\u5929\u6027\u98CE\u75B9\u7EFC\u5408\u5F81",
        summary: "\u98CE\u75B9\u8868\u73B0\u4E3A\u53D1\u70ED\u3001\u6591\u4E18\u75B9\u53CA\u8033\u540E/\u6795\u540E\u6DCB\u5DF4\u7ED3\u80BF\u5927\uFF0C\u5168\u8EAB\u75C7\u72B6\u8F7B\u3002\u598A\u5A20\u65E9\u671F\u611F\u67D3\u53EF\u7ECF\u80CE\u76D8\u81F4\u80CE\u513F\u7578\u5F62\uFF08\u5148\u5929\u6027\u98CE\u75B9\u7EFC\u5408\u5F81\uFF09\uFF0C\u7591\u4F3C\u75C5\u4F8B\u9700\u9694\u79BB\u5E76\u6309\u89C4\u5B9A\u4E0A\u62A5\u3002",
        heading: "\u7B2C\u4E09\u8282\u98CE"
      },
      {
        id: "c04p03",
        title: "\u5E7C\u513F\u6025\u75B9\u7684\u5178\u578B\u70ED\u578B\u4E0E\u76AE\u75B9",
        summary: "\u591A\u89C1\u4E8E3\u5C81\u4EE5\u4E0B\u5A74\u5E7C\u513F\uFF0C\u9AD8\u70ED3\uFF5E5\u5929\u800C\u5168\u8EAB\u75C7\u72B6\u8F7B\u5FAE\uFF0C\u70ED\u9000\u540E\u51FA\u73B0\u73AB\u7470\u7EA2\u8272\u6591\u4E18\u75B9\uFF08\u70ED\u9000\u75B9\u51FA\uFF09\u3002\u591A\u4E3A\u826F\u6027\u81EA\u9650\u6027\u8FC7\u7A0B\uFF0C\u6CBB\u7597\u4EE5\u5BF9\u75C7\u5904\u7406\u4E3A\u4E3B\u3002",
        heading: "\u7B2C\u56DB\u8282\u5E7C\u513F\u6025\u75B9"
      },
      {
        id: "c04p04",
        title: "\u6C34\u75D8\u76AE\u75B9\u7684\u7279\u70B9",
        summary: "\u6C34\u75D8\u76AE\u75B9\u5411\u5FC3\u6027\u5206\u5E03\uFF0C\u6591\u75B9\u3001\u4E18\u75B9\u3001\u75B1\u75B9\u3001\u7ED3\u75C2\u53EF\u540C\u65F6\u5B58\u5728\uFF0C\u4F20\u67D3\u6027\u6781\u5F3A\u3002\u591A\u4E3A\u81EA\u9650\u6027\uFF0C\u7EA610\u5929\u81EA\u6108\uFF1B\u9700\u6CE8\u610F\u9694\u79BB\u53CA\u9632\u6CBB\u76AE\u80A4\u7EE7\u53D1\u611F\u67D3\u3002",
        heading: "\u7B2C\u4E94\u8282 \u6C34 \u75D8"
      },
      {
        id: "c04p05",
        title: "\u6D41\u884C\u6027\u816E\u817A\u708E\u7684\u8BC6\u522B",
        summary: "\u4EE5\u816E\u817A\u6216\u988C\u4E0B\u817A\u975E\u5316\u8113\u6027\u80BF\u75DB\u4E3A\u7279\u5F81\uFF0C\u53EF\u5E76\u53D1\u8111\u819C\u8111\u708E\u3001\u80F0\u817A\u708E\uFF1B90%\u60A3\u8005\u65E9\u671F\u8840\u6E05\u548C\u5C3F\u6DC0\u7C89\u9176\u8F7B\u4E2D\u5EA6\u5347\u9AD8\u3002\u6CBB\u7597\u4EE5\u5BF9\u75C7\u652F\u6301\u4E3A\u4E3B\uFF0C\u9694\u79BB\u81F3\u816E\u817A\u80BF\u80C0\u5B8C\u5168\u6D88\u9000\u3002",
        heading: "\u7B2C\u516D\u8282"
      },
      {
        id: "c04p06",
        title: "\u7EC6\u83CC\u6027\u75E2\u75BE\u7684\u8BCA\u65AD\u4E0E\u9694\u79BB",
        summary: "\u5FD7\u8D3A\u83CC\u5F15\u8D77\uFF0C\u53D1\u70ED\u3001\u8179\u75DB\u3001\u8179\u6CFB\u3001\u91CC\u6025\u540E\u91CD\u3001\u9ECF\u6DB2\u4FBF\uFF1B\u7CAA\u955C\u68C0\u89C1\u8113\u7EC6\u80DE\u548C\u7EA2\u7EC6\u80DE\uFF0C\u5DE8\u566C\u7EC6\u80DE\u6709\u52A9\u8BCA\u65AD\u3002\u6D88\u5316\u9053\u9694\u79BB\u81F3\u75C7\u72B6\u6D88\u5931\u3001\u5927\u4FBF\u57F9\u517B\u8FDE\u7EED2\u6B21\u9634\u6027\uFF1B\u4E2D\u6BD2\u578B\u9700\u8FC5\u901F\u964D\u6E29\u6B62\u60CA\u3001\u964D\u9885\u538B\u3002",
        heading: "\u7B2C\u516B\u8282 \u7EC6\u83CC\u6027\u75E2\u75BE"
      },
      {
        id: "c04p07",
        title: "\u6D41\u884C\u6027\u8111\u810A\u9AD3\u819C\u708E\u7684\u8BC6\u522B",
        summary: "\u51AC\u6625\u5B63\uFF0C\u7A81\u8D77\u9AD8\u70ED\u3001\u5934\u75DB\u3001\u5455\u5410\uFF0C\u76AE\u80A4\u9ECF\u819C\u7600\u70B9\u7600\u6591\uFF0C\u8111\u819C\u523A\u6FC0\u5F81\u9633\u6027\u3002\u666E\u901A\u578B\u9996\u9009\u9752\u9709\u7D20\u6216\u4E09\u4EE3\u5934\u5B62\uFF1B\u66B4\u53D1\u578B\u9700\u8FC5\u901F\u7EA0\u6B63\u4F11\u514B\u3001\u964D\u4F4E\u9885\u5185\u538B\uFF0C\u6297\u751F\u7D20\u7597\u7A0B\u81F3\u5C111\u5468\u3002",
        heading: "\u7B2C\u4E5D\u8282"
      },
      {
        id: "c04p08",
        title: "\u513F\u7AE5\u539F\u53D1\u6027\u80BA\u7ED3\u6838\u7684\u7279\u70B9",
        summary: "\u539F\u53D1\u6027\u80BA\u7ED3\u6838\u662F\u513F\u7AE5\u80BA\u7ED3\u6838\u7684\u4E3B\u8981\u7C7B\u578B\uFF0C\u5305\u62EC\u539F\u53D1\u7EFC\u5408\u5F81\u548C\u652F\u6C14\u7BA1\u6DCB\u5DF4\u7ED3\u7ED3\u6838\uFF1B\u80F8\u7247\u53EF\u5448\u201C\u54D1\u94C3\u72B6\u201D\u53CC\u6781\u5F71\u3002\u5A74\u5E7C\u513F\u53EF\u6025\u6027\u9AD8\u70ED\u4F46\u4E00\u822C\u60C5\u51B5\u76F8\u5BF9\u8F83\u597D\uFF0C\u786E\u8BCA\u4F9D\u9760\u75C5\u539F\u5B66\u548C\u5F71\u50CF\u5B66\u7EFC\u5408\u5224\u65AD\u3002",
        heading: "\u7B2C\u5341\u8282"
      },
      {
        id: "c04p09",
        title: "\u513F\u7AE5\u6D41\u611F\u7684\u6CBB\u7597\u4E0E\u9884\u9632",
        summary: "\u7532\u578B\u6D41\u611F\u75C5\u6BD2\u6613\u53D8\u5F02\uFF0C\u513F\u7AE5\u611F\u67D3\u7387\u9AD8\u3002\u5965\u53F8\u4ED6\u97E6\u53EF\u7528\u4E8E1\u5C81\u4EE5\u4E0A\u513F\u7AE5\uFF0C2 mg/(kg\xB7\u6B21)\u3001\u6BCF\u65E52\u6B21\u3001\u8FDE\u75285\u5929\uFF0C\u65E9\u671F\u4F7F\u7528\u6548\u679C\u66F4\u597D\uFF1B\u6BCF\u5E74\u6D41\u611F\u5B63\u524D\u63A5\u79CD\u75AB\u82D7\u662F\u6700\u7B80\u4FBF\u7ECF\u6D4E\u7684\u9884\u9632\u65B9\u6CD5\u3002",
        heading: "\u7B2C\u5341\u4E03\u8282\u6D41\u884C\u6027\u611F\u5192"
      },
      {
        id: "c04p10",
        title: "\u624B\u8DB3\u53E3\u75C5\u91CD\u75C7\u7684\u65E9\u671F\u4FE1\u53F7",
        summary: "\u7531\u80A0\u9053\u75C5\u6BD2\uFF08CoxA16\u3001EV71\u7B49\uFF09\u5F15\u8D77\uFF0C\u624B\u3001\u8DB3\u3001\u53E3\u3001\u81C0\u51FA\u75B9\u30023\u5C81\u4EE5\u4E0B\u5C24\u5176EV71\u611F\u67D3\u9700\u8B66\u60D5\u7CBE\u795E\u5DEE\u3001\u55DC\u7761\u3001\u6613\u60CA\u3001\u80A2\u4F53\u6296\u52A8\u3001\u5455\u5410\u7B49\u795E\u7ECF\u7CFB\u7EDF\u53D7\u7D2F\u8868\u73B0\uFF0C\u53EF\u8FC5\u901F\u53D1\u5C55\u4E3A\u8111\u5E72\u8111\u708E\u3001\u795E\u7ECF\u6E90\u6027\u80BA\u6C34\u80BF\u3002",
        heading: "\u7B2C\u5341\u516B\u8282\u624B\u8DB3\u53E3\u75C5"
      }
    ]
  },
  {
    id: "sys05",
    chapter: 5,
    name: "\u6D88\u5316\u7CFB\u7EDF\u75BE\u75C5",
    file: "\u89C4\u57F9-\u7B2C05\u7AE0-\u6D88\u5316\u7CFB\u7EDF\u75BE\u75C5.md",
    points: [
      {
        id: "c05p01",
        title: "\u8179\u6CFB\u75C5\u7684\u8BCA\u65AD\u8981\u70B9",
        summary: "\u5927\u4FBF\u6B21\u6570\u6BD4\u5E73\u65F6\u589E\u591A\uFF08\u6BCF\u65E5\u22653\u6B21\uFF09\u4E14\u5927\u4FBF\u6027\u72B6\u6539\u53D8\uFF08\u7A00\u4FBF\u3001\u6C34\u6837\u4FBF\u3001\u9ECF\u6DB2\u4FBF\u6216\u8113\u8840\u4FBF\uFF09\u3002\u6B63\u5E38\u5A74\u513F\u5927\u4FBF\u91CF\u7EA65 g/(kg\xB724h)\uFF0C\u8D85\u8FC710 g/(kg\xB724h)\u53EF\u8BCA\u65AD\u8179\u6CFB\u3002",
        heading: "\u7B2C\u56DB\u8282\u8179\u6CFB\u75C5"
      },
      {
        id: "c05p02",
        title: "\u8131\u6C34\u7A0B\u5EA6\u7684\u5206\u5EA6",
        summary: "\u8F7B\u5EA6\u8131\u6C34\u7EA6\u5931\u6C345%\uFF0C\u4E2D\u5EA65%\uFF5E10%\uFF0C\u91CD\u5EA6>10%\u3002\u91CD\u5EA6\u8131\u6C34\u8868\u73B0\u4E3A\u6781\u5EA6\u840E\u9761\u3001\u76AE\u80A4\u5F39\u6027\u6D88\u5931\uFF08\u634F\u8D77\u56DE\u590D\u22652\u79D2\uFF09\u3001\u773C\u7A9D\u660E\u663E\u51F9\u9677\u3001\u65E0\u5C3F\u3001\u8109\u7EC6\u5F31\u3001\u8840\u538B\u4E0B\u964D\u751A\u81F3\u4F11\u514B\u3002",
        heading: "\u7B2C\u56DB\u8282\u8179\u6CFB\u75C5"
      },
      {
        id: "c05p03",
        title: "\u91CD\u5EA6\u8131\u6C34\u7684\u6269\u5BB9\u6CBB\u7597",
        summary: "\u9996\u5148\u75282:1\u7B49\u5F20\u542B\u94A0\u6DB220 ml/kg\uFF0C\u572830\uFF5E60\u5206\u949F\u5185\u5FEB\u901F\u8F93\u5165\uFF1B\u5FAA\u73AF\u672A\u6539\u5584\u53EF\u518D\u6B21\u6269\u5BB9\u3002\u65E0\u9759\u8109\u8F93\u6DB2\u6761\u4EF6\u65F6\uFF0C\u53EF\u9F3B\u9972ORS 20 ml/(kg\xB7h)\uFF0C\u603B\u91CF\u4E0D\u8D85\u8FC7120 ml/kg\uFF0C\u5E76\u6BCF1\uFF5E2\u5C0F\u65F6\u8BC4\u4F30\u3002",
        heading: "\u7B2C\u56DB\u8282\u8179\u6CFB\u75C5"
      },
      {
        id: "c05p04",
        title: "\u4E0D\u540C\u8131\u6C34\u6027\u8D28\u7684\u8865\u6DB2\u9009\u62E9",
        summary: "\u6269\u5BB9\u540E\u6309\u8131\u6C34\u6027\u8D28\u9009\u6DB2\uFF1A\u7B49\u6E17\u75283:2:1\u6DB2\uFF0C\u4F4E\u6E17\u75284:3:2\u6DB2\uFF0C\u9AD8\u6E17\u75286:2:1\u6DB2\u3002\u8F7B\u4E2D\u5EA6\u8131\u6C34\u53EF\u7528\u4F4E\u6E17ORS 50\uFF5E75 ml/kg\uFF0C4\u5C0F\u65F6\u5185\u670D\u5B8C\uFF1B\u9884\u9632\u8131\u6C34\u6309\u5E74\u9F84\u6BCF\u6B21\u7A00\u4FBF\u540E\u886550\uFF5E150 ml\u3002",
        heading: "\u7B2C\u56DB\u8282\u8179\u6CFB\u75C5"
      },
      {
        id: "c05p05",
        title: "\u4E09\u79CD\u5E38\u89C1\u53E3\u8154\u708E\u7684\u9274\u522B",
        summary: "\u9E45\u53E3\u75AE\u4E3A\u767D\u8272\u4E73\u51DD\u5757\u6837\u7269\uFF0C\u4E0D\u6613\u64E6\u53BB\uFF1B\u75B1\u75B9\u6027\u53E3\u708E\u4E3A\u5355\u4E2A\u6216\u6210\u7C07\u5C0F\u75B1\u75B9\uFF0C\u591A\u4F34\u53D1\u70ED\uFF1B\u6E83\u75A1\u6027\u53E3\u708E\u4E3A\u7070\u767D\u6216\u9EC4\u8272\u5047\u819C\uFF0C\u8FB9\u754C\u6E05\u3001\u6613\u64E6\u53BB\u3002\u9E45\u53E3\u75AE\u53EF\u75282%\u78B3\u9178\u6C22\u94A0\u6E05\u6D17\u540E\u6D82\u5236\u9709\u83CC\u7D20\u3002",
        heading: "\u7B2C\u4E8C\u8282\u53E3\u8154\u708E"
      },
      {
        id: "c05p06",
        title: "\u513F\u7AE5\u6162\u6027\u80C3\u708E\u7684\u7279\u70B9",
        summary: "\u513F\u7AE5\u6162\u6027\u80C3\u708E\u4EE5\u6D45\u8868\u6027\u80C3\u708E\u6700\u5E38\u89C1\uFF0C\u5E7D\u95E8\u87BA\u6746\u83CC\u611F\u67D3\u662F\u91CD\u8981\u75C5\u56E0\u3002\u8868\u73B0\u4E3A\u53CD\u590D\u65E0\u89C4\u5F8B\u8179\u75DB\uFF0C\u5251\u7A81\u4E0B\u6216\u8110\u5468\u56FA\u5B9A\u538B\u75DB\uFF1B\u80C3\u955C\u7ED3\u5408\u9ECF\u819C\u6D3B\u68C0\u662F\u8BCA\u65AD\u6700\u53EF\u9760\u7684\u65B9\u6CD5\u3002",
        heading: "\u7B2C\u4E09\u8282\u80C3\u708E"
      },
      {
        id: "c05p07",
        title: "\u751F\u7406\u6027\u4E0E\u75C5\u7406\u6027\u53CD\u6D41\u7684\u533A\u5206",
        summary: "\u751F\u7406\u6027\u53CD\u6D41\u9910\u540E\u22645\u6B21/\u5C0F\u65F6\uFF0C\u7A7A\u8179\u6216\u7761\u7720\u65F6\u4E0D\u53D1\u751F\uFF1B\u53CD\u6D41\u9891\u7E41\u5E76\u5F15\u8D77\u75C7\u72B6\u6216\u5E76\u53D1\u75C7\uFF08\u98DF\u7BA1\u708E\u3001\u5438\u5165\u6027\u80BA\u708E\u3001\u751F\u957F\u969C\u788D\uFF09\u4E3A\u75C5\u7406\u6027\u300224\u5C0F\u65F6\u98DF\u7BA1pH\u76D1\u6D4B\u662F\u8BCA\u65ADGER\u7684\u91D1\u6807\u51C6\u3002",
        heading: "\u7B2C\u4E94\u8282 \u80C3\u98DF\u7BA1\u53CD\u6D41"
      },
      {
        id: "c05p08",
        title: "GERD\u7684\u5916\u79D1\u6307\u5F81",
        summary: "\u5185\u79D1\u6CBB\u75976\uFF5E8\u5468\u65E0\u6548\u5E76\u4F34\u4E25\u91CD\u5E76\u53D1\u75C7\uFF08\u6D88\u5316\u9053\u51FA\u8840\u3001\u8425\u517B\u4E0D\u826F\u3001\u751F\u957F\u53D1\u80B2\u8FDF\u7F13\uFF09\u3001\u4E25\u91CD\u98DF\u7BA1\u708E/\u6E83\u75A1/\u72ED\u7A84/Barrett\u98DF\u7BA1\uFF0C\u6216\u4E25\u91CD\u547C\u5438\u9053\u5E76\u53D1\u75C7\uFF08\u53CD\u590D\u5438\u5165\u6027\u80BA\u708E\u3001\u7A92\u606F\uFF09\u65F6\u53EF\u8003\u8651\u6297\u53CD\u6D41\u624B\u672F\u3002",
        heading: "\u7B2C\u4E94\u8282 \u80C3\u98DF\u7BA1\u53CD\u6D41"
      },
      {
        id: "c05p09",
        title: "\u6D88\u5316\u6027\u6E83\u75A1\u7684\u75C5\u56E0\u4E0E\u8BCA\u65AD",
        summary: "\u80C3\u9178\u548C\u80C3\u86CB\u767D\u9176\u662F\u4E3B\u8981\u539F\u56E0\uFF0C\u5E7D\u95E8\u87BA\u6746\u83CC\u611F\u67D3\u5173\u7CFB\u5BC6\u5207\uFF0CNSAIDs\u548C\u5E94\u6FC0\u53EF\u81F4\u7EE7\u53D1\u6027\u6E83\u75A1\u3002\u4E3B\u8981\u5E76\u53D1\u75C7\u4E3A\u4E0A\u6D88\u5316\u9053\u51FA\u8840\u3001\u7A7F\u5B54\u548C\u5E7D\u95E8\u6897\u963B\uFF1B\u80C3\u955C\u662F\u8BCA\u65AD\u6700\u51C6\u786E\u7684\u65B9\u6CD5\u3002",
        heading: "\u7B2C\u516D\u8282\uFF1A\u6D88\u5316\u6027\u6E83\u75A1\u75C5"
      },
      {
        id: "c05p10",
        title: "\u6D88\u5316\u6027\u6E83\u75A1\u7684\u6CBB\u7597\u8981\u70B9",
        summary: "\u6CBB\u7597\u5305\u62EC\u996E\u98DF\u8C03\u6574\u3001\u6291\u9178\uFF08PPI\u6216H\u2082\u53D7\u4F53\u62EE\u6297\u5242\uFF09\u3001\u9ECF\u819C\u4FDD\u62A4\u53CA\u5BF9\u75C7\u6B62\u8840\uFF1BHp\u9633\u6027\u8005\u9700\u6839\u9664Hp\u4EE5\u964D\u4F4E\u590D\u53D1\u7387\u3002\u5408\u5E76\u7A7F\u5B54\u65F6\u5E94\u5C3D\u5FEB\u624B\u672F\uFF0C\u5E7D\u95E8\u6897\u963B\u53EF\u884C\u7403\u56CA\u6269\u5F20\u3002",
        heading: "\u7B2C\u516D\u8282\uFF1A\u6D88\u5316\u6027\u6E83\u75A1\u75C5"
      }
    ]
  },
  {
    id: "sys06",
    chapter: 6,
    name: "\u547C\u5438\u7CFB\u7EDF\u75BE\u75C5",
    file: "\u89C4\u57F9-\u7B2C06\u7AE0-\u547C\u5438\u7CFB\u7EDF\u75BE\u75C5.md",
    points: [
      {
        id: "c06p01",
        title: "\u4E0A\u611F\u7684\u75C5\u539F\u4E0E\u6CBB\u7597\u539F\u5219",
        summary: "\u4E0A\u611F\u662F\u5C0F\u513F\u6700\u5E38\u89C1\u7684\u75BE\u75C5\uFF0C90%\u4EE5\u4E0A\u7531\u75C5\u6BD2\u5F15\u8D77\uFF0C\u4E00\u822C\u4E0D\u9700\u4F7F\u7528\u6297\u751F\u7D20\uFF0C\u6CBB\u7597\u4EE5\u5BF9\u75C7\u4E3A\u4E3B\u3002\u4EC5\u5728\u6709\u7EC6\u83CC\u611F\u67D3\u8BC1\u636E\u65F6\u7528\u6297\u751F\u7D20\uFF0CA\u7EC4\u6EB6\u8840\u6027\u94FE\u7403\u83CC\u6241\u6843\u4F53\u708E\u53EF\u7528\u9752\u9709\u7D2010\uFF5E14\u5929\u3002",
        heading: "\u7B2C\u4E8C\u8282\u6025\u6027\u4E0A\u547C\u5438\u9053\u611F\u67D3"
      },
      {
        id: "c06p02",
        title: "\u6025\u6027\u5589\u708E\u7684\u5178\u578B\u8868\u73B0",
        summary: "\u591A\u89C1\u4E8E1\uFF5E3\u5C81\u5E7C\u513F\uFF0C\u6025\u6027\u8D77\u75C5\uFF0C\u53D1\u70ED\u3001\u72AC\u5420\u6837\u54B3\u55FD\u3001\u58F0\u5636\u3001\u5438\u6C14\u6027\u5589\u9E23\u548C\u5438\u6C14\u6027\u547C\u5438\u56F0\u96BE\uFF0C\u591C\u95F4\u5E38\u52A0\u91CD\u3002\u56E0\u5C0F\u513F\u5589\u8154\u72ED\u7A84\u3001\u9ECF\u819C\u4E0B\u7EC4\u7EC7\u758F\u677E\uFF0C\u6613\u53D1\u751F\u5589\u6897\u963B\u3002",
        heading: "\u7B2C\u4E09\u8282\u6025\u6027\u611F\u67D3\u6027\u5589\u708E"
      },
      {
        id: "c06p03",
        title: "\u5589\u6897\u963B\u5206\u5EA6\u4E0E\u5904\u7406",
        summary: "1\u5EA6\u4EC5\u6D3B\u52A8\u540E\u5589\u9E23\u548C\u5438\u6C14\u6027\u547C\u5438\u56F0\u96BE\uFF1B2\u5EA6\u5B89\u9759\u65F6\u5373\u6709\u5589\u9E23\u53CA\u5438\u6C14\u6027\u547C\u5438\u56F0\u96BE\u3001\u5FC3\u7387\u589E\u5FEB\uFF1B3\u5EA6\u51FA\u73B0\u70E6\u8E81\u3001\u53D1\u7EC0\u3001\u5FC3\u97F3\u4F4E\u949D\uFF1B4\u5EA6\u8870\u7AED\u660F\u7761\u3001\u4E09\u51F9\u5F81\u53CD\u800C\u4E0D\u660E\u663E\u30022\u5EA6\u4EE5\u4E0A\u9700\u7CD6\u76AE\u8D28\u6FC0\u7D20\uFF0C\u4E25\u91CD\u8005\u63D2\u7BA1\u6216\u5207\u5F00\u3002",
        heading: "\u7B2C\u4E09\u8282\u6025\u6027\u611F\u67D3\u6027\u5589\u708E"
      },
      {
        id: "c06p04",
        title: "\u6025\u6027\u652F\u6C14\u7BA1\u708E\u7684\u7279\u70B9",
        summary: "\u591A\u7EE7\u53D1\u4E8E\u4E0A\u611F\uFF0C\u521D\u4E3A\u5E72\u54B3\uFF0C\u4EE5\u540E\u6709\u75F0\uFF0C\u54B3\u55FD\u4E00\u822C\u6301\u7EED7\uFF5E10\u5929\uFF0C\u5A74\u5E7C\u513F\u75C7\u72B6\u8F83\u91CD\u3002\u6CBB\u7597\u4EE5\u5BF9\u75C7\u3001\u6B62\u54B3\u5316\u75F0\u4E3A\u4E3B\uFF0C\u6709\u7EC6\u83CC\u6216\u652F\u539F\u4F53\u611F\u67D3\u8BC1\u636E\u65F6\u7528\u6297\u751F\u7D20\u3002",
        heading: "\u7B2C\u56DB\u8282 \u6025\u6027\u652F\u6C14\u7BA1\u708E"
      },
      {
        id: "c06p05",
        title: "\u6BDB\u7EC6\u652F\u6C14\u7BA1\u708E\u7684\u7279\u70B9",
        summary: "\u591A\u89C1\u4E8E2\u5C81\u4EE5\u4E0B\uFF0C\u5C24\u51761\uFF5E6\u4E2A\u6708\u5A74\u513F\uFF0CRSV\u662F\u6700\u5E38\u89C1\u75C5\u539F\u3002\u5148\u6709\u9F3B\u585E\u3001\u6D41\u6D95\u3001\u523A\u6FC0\u6027\u54B3\u55FD\uFF0C1\uFF5E3\u5929\u540E\u51FA\u73B0\u547C\u5438\u6025\u4FC3\u3001\u5598\u606F\u3001\u4E09\u51F9\u5F81\uFF1B\u6CBB\u7597\u4EE5\u6C27\u7597\u3001\u4FDD\u6301\u6C14\u9053\u901A\u7545\u548C\u8865\u6DB2\u7B49\u652F\u6301\u4E3A\u4E3B\uFF0C\u4E0D\u5E38\u89C4\u7528\u6297\u751F\u7D20\u6216\u5229\u5DF4\u97E6\u6797\u3002",
        heading: "\u7B2C\u4E94\u8282 \u6BDB\u7EC6\u652F\u6C14\u7BA1\u708E"
      },
      {
        id: "c06p06",
        title: "\u652F\u6C14\u7BA1\u54EE\u5598\u7684\u8BCA\u65AD\u7EBF\u7D22",
        summary: "\u53CD\u590D\u53D1\u4F5C\u5598\u606F\u3001\u54B3\u55FD\u3001\u6C14\u4FC3\u3001\u80F8\u95F7\uFF0C\u5E38\u591C\u95F4\u6216\u6E05\u6668\u52A0\u91CD\uFF0C\u75C7\u72B6\u5BF9\u652F\u6C14\u7BA1\u8212\u5F20\u5242\u53CD\u5E94\u826F\u597D\uFF1B\u80BA\u529F\u80FD\u793A\u53EF\u9006\u6027\u6C14\u6D41\u53D7\u9650\uFF08\u652F\u6C14\u7BA1\u8212\u5F20\u8BD5\u9A8C\u9633\u6027\uFF09\u3002\u8FC7\u654F\u53F2\u3001\u6E7F\u75B9\u6216\u8FC7\u654F\u6027\u9F3B\u708E\u53F2\u6709\u52A9\u63D0\u793A\u3002",
        heading: "\u7B2C\u516D\u8282"
      },
      {
        id: "c06p07",
        title: "\u54EE\u5598\u6025\u6027\u53D1\u4F5C\u7684\u5904\u7406",
        summary: "\u6025\u6027\u53D1\u4F5C\u9996\u9009\u5438\u5165\u901F\u6548\u03B2\u2082\u53D7\u4F53\u6FC0\u52A8\u5242\uFF08\u5982\u6C99\u4E01\u80FA\u9187\uFF09\uFF0C\u4E2D\u91CD\u5EA6\u53EF\u8054\u5408\u5F02\u4E19\u6258\u6EB4\u94F5\u3001\u5E03\u5730\u5948\u5FB7\u96FE\u5316\u5E76\u5438\u6C27\uFF1B\u91CD\u75C7\u6216\u63A7\u5236\u4E0D\u4F73\u8005\u9700\u5168\u8EAB\u7CD6\u76AE\u8D28\u6FC0\u7D20\u5E76\u5BC6\u5207\u76D1\u6D4B\u3002",
        heading: "\u7B2C\u516D\u8282"
      },
      {
        id: "c06p08",
        title: "\u54EE\u5598\u957F\u671F\u63A7\u5236\u6CBB\u7597",
        summary: "\u4EE5\u5438\u5165\u578B\u7CD6\u76AE\u8D28\u6FC0\u7D20\uFF08ICS\uFF09\u4E3A\u57FA\u7840\u7684\u957F\u671F\u63A7\u5236\u6CBB\u7597\uFF0C\u6309\u54EE\u5598\u63A7\u5236\u6C34\u5E73\u5206\u7EA7\u8C03\u6574\u65B9\u6848\uFF1A\u7B2C1\u7EA7\u6309\u9700\u7528\u7F13\u89E3\u836F\uFF0C\u22652\u7EA7\u5F00\u59CB\u63A7\u5236\u836F\uFF1B\u540C\u65F6\u8FDB\u884C\u54EE\u5598\u6559\u80B2\u3001\u73AF\u5883\u63A7\u5236\u548C\u5B9A\u671F\u8BC4\u4F30\u3002",
        heading: "\u7B2C\u516D\u8282"
      },
      {
        id: "c06p09",
        title: "\u80F8\u8154\u79EF\u6DB2\u7684\u8BCA\u65AD\u8981\u70B9",
        summary: "\u80F8\u7247\u548C\u80F8\u90E8B\u8D85\u662F\u786E\u8BA4\u79EF\u6DB2\u53CA\u5B9A\u4F4D\u7684\u91CD\u8981\u68C0\u67E5\u3002\u80F8\u6C34\u68C0\u67E5\u533A\u5206\u6F0F\u51FA\u6DB2\u4E0E\u6E17\u51FA\u6DB2\uFF1A\u6E17\u51FA\u6DB2\u5916\u89C2\u9EC4/\u8113/\u8840\u6027\u3001\u53EF\u81EA\u51DD\uFF0C\u6BD4\u91CD>1.016\u3001\u86CB\u767D>30 g/L\u3001Rivalta\u9633\u6027\uFF0C\u80F8\u6C34/\u8840\u6E05\u86CB\u767D\u53CALDH\u6BD4\u503C\u5347\u9AD8\uFF1B\u513F\u7AE5\u611F\u67D3\u6027\u79EF\u6DB2\u5E38\u89C1\u7EC6\u83CC\u3001\u7ED3\u6838\u3001\u652F\u539F\u4F53\u3002",
        heading: "\u7B2C\u4E03\u8282\u80F8\u8154\u79EF\u6DB2"
      },
      {
        id: "c06p10",
        title: "\u513F\u7AE5CAP\u7684\u75C5\u539F\u4E0E\u6CBB\u7597\u8981\u70B9",
        summary: "CAP\u662F\u513F\u7AE5\u4F4F\u9662\u6700\u5E38\u89C1\u539F\u56E0\u30015\u5C81\u4EE5\u4E0B\u6B7B\u4EA1\u9996\u4F4D\u75C5\u56E0\u3002\u75C5\u539F\u968F\u5E74\u9F84\u4E0D\u540C\uFF0C\u75C5\u6BD2\u7EA6\u5360\u5A74\u5E7C\u513F\u4E00\u534A\uFF0C\u80BA\u708E\u94FE\u7403\u83CC\u662F\u6700\u5E38\u89C1\u7EC6\u83CC\u75C5\u539F\u30024\u6708\u9F84\uFF5E5\u5C81\u8F7B\u75C7\u9996\u9009\u53E3\u670D\u963F\u83AB\u897F\u6797\uFF1B\u6297\u83CC\u7597\u7A0B\u4E00\u822C\u7528\u81F3\u70ED\u9000\u5E73\u7A33\u3001\u75C7\u72B6\u6539\u5584\u540E3\uFF5E5\u5929\u3002",
        heading: "\u7B2C\u516B\u8282\u4E00\u513F\u7AE5\u793E\u533A\u83B7\u5F97\u6027\u80BA\u708E\u7684\u6982\u8FF0"
      },
      {
        id: "c06p11",
        title: "\u91CD\u75C7\u80BA\u708E\u7684\u547C\u5438\u589E\u5FEB\u6807\u51C6",
        summary: "\u91CD\u75C7\u80BA\u708E\u547C\u5438\u660E\u663E\u589E\u5FEB\u7684\u6807\u51C6\uFF1A\u5A74\u513FRR>70\u6B21/\u5206\uFF0C\u5E74\u957F\u513FRR>50\u6B21/\u5206\u30022\u6708\u9F84\uFF5E5\u5C81CAP\u51FA\u73B0\u80F8\u58C1\u5438\u6C14\u6027\u51F9\u9677\u3001\u9F3B\u6247\u6216\u547B\u541F\u4E4B\u4E00\uFF0C\u63D0\u793A\u4F4E\u6C27\u8840\u75C7\uFF0C\u9700\u4F4F\u9662\u5E76\u5438\u6C27\u3002",
        heading: "\u7B2C\u516B\u8282\u4E00\u513F\u7AE5\u793E\u533A\u83B7\u5F97\u6027\u80BA\u708E\u7684\u6982\u8FF0"
      }
    ]
  },
  {
    id: "sys07",
    chapter: 7,
    name: "\u5FAA\u73AF\u7CFB\u7EDF\u75BE\u75C5",
    file: "\u89C4\u57F9-\u7B2C07\u7AE0-\u5FAA\u73AF\u7CFB\u7EDF\u75BE\u75C5.md",
    points: [
      {
        id: "c07p01",
        title: "\u5E38\u89C1\u5148\u5FC3\u75C5\u7684\u5206\u7C7B\u4E0E\u7279\u70B9",
        summary: "\u5148\u5FC3\u75C5\u4EE5\u5BA4\u95F4\u9694\u7F3A\u635F\u6700\u5E38\u89C1\u3002\u5DE6\u5411\u53F3\u5206\u6D41\u578B\uFF08VSD\u3001ASD\u3001PDA\uFF09\u65E0\u9752\u7D2B\uFF0C\u6613\u53CD\u590D\u80BA\u708E\u548C\u5FC3\u8870\uFF1B\u53F3\u5411\u5DE6\u5206\u6D41\u578B\uFF08\u6CD5\u6D1B\u56DB\u8054\u75C7\uFF09\u4EE5\u9752\u7D2B\u3001\u8E72\u8E1E\u3001\u6775\u72B6\u6307\u4E3A\u7279\u5F81\u3002",
        heading: "\u7B2C\u4E8C\u8282 \u5BA4\u95F4\u9694\u7F3A\u635F"
      },
      {
        id: "c07p02",
        title: "\u5BA4\u95F4\u9694\u7F3A\u635F\u7684\u5178\u578B\u4F53\u5F81",
        summary: "\u80F8\u9AA8\u5DE6\u7F18\u7B2C3\uFF5E4\u808B\u95F4\u53EF\u95FB\u53CA\u54CD\u4EAE\u7C97\u7CD9\u7684\u5168\u6536\u7F29\u671F\u6742\u97F3\uFF0C\u5411\u5468\u56F4\u4F20\u5BFC\u5E76\u5E38\u4F34\u9707\u98A4\uFF0CP\u2082\u4EA2\u8FDB\uFF1B\u5A74\u513F\u53EF\u4EC5\u8868\u73B0\u4E3A\u53CD\u590D\u80BA\u708E\u3001\u5582\u517B\u56F0\u96BE\u548C\u5FC3\u8870\u3002\u8D85\u58F0\u5FC3\u52A8\u56FE\u53EF\u786E\u8BCA\u3002",
        heading: "\u7B2C\u4E8C\u8282 \u5BA4\u95F4\u9694\u7F3A\u635F"
      },
      {
        id: "c07p03",
        title: "\u623F\u95F4\u9694\u7F3A\u635F\u7684\u4F53\u5F81\u4E0E\u68C0\u67E5",
        summary: "\u80F8\u9AA8\u5DE6\u7F18\u7B2C2\uFF5E3\u808B\u95F4\u6536\u7F29\u671F\u6742\u97F3\uFF0CP\u2082\u589E\u5F3A\u5E76\u56FA\u5B9A\u5206\u88C2\uFF1B\u5FC3\u7535\u56FE\u5E38\u793A\u7535\u8F74\u53F3\u504F\u548C\u53F3\u675F\u652F\u4F20\u5BFC\u963B\u6EDE\uFF1B\u8D85\u58F0\u89C1\u53F3\u623F\u53F3\u5BA4\u589E\u5927\u3001\u623F\u95F4\u9694\u56DE\u58F0\u5931\u843D\u53CA\u5BA4\u95F4\u9694\u77DB\u76FE\u8FD0\u52A8\u3002",
        heading: "\u7B2C\u4E09\u8282 \u623F\u95F4\u9694\u7F3A\u635F"
      },
      {
        id: "c07p04",
        title: "\u52A8\u8109\u5BFC\u7BA1\u672A\u95ED\u7684\u5178\u578B\u8868\u73B0",
        summary: "\u80F8\u9AA8\u5DE6\u7F18\u7B2C2\u808B\u95F4\u8FDE\u7EED\u6027\u673A\u5668\u6837\u6742\u97F3\uFF0C\u4F34\u9707\u98A4\uFF0C\u8109\u538B\u589E\u5BBD\u3001\u6C34\u51B2\u8109\uFF1B\u6613\u53CD\u590D\u80BA\u708E\u548C\u5FC3\u8870\u3002\u8D85\u58F0\u53EF\u76F4\u63A5\u663E\u793A\u672A\u95ED\u5BFC\u7BA1\u53CA\u8FDE\u7EED\u6027\u5DE6\u5411\u53F3\u5206\u6D41\uFF0C\u6CBB\u7597\u53EF\u9009\u4ECB\u5165\u5C01\u5835\u6216\u624B\u672F\u3002",
        heading: "\u7B2C\u56DB\u8282 \u4E00 \u52A8\u8109\u5BFC\u7BA1\u672A\u95ED"
      },
      {
        id: "c07p05",
        title: "\u6CD5\u6D1B\u56DB\u8054\u75C7\u7684\u56DB\u8054\u7578\u5F62\u4E0E\u8868\u73B0",
        summary: "\u56DB\u79CD\u7578\u5F62\u4E3A\u5BA4\u95F4\u9694\u7F3A\u635F\u3001\u80BA\u52A8\u8109\u72ED\u7A84\u3001\u4E3B\u52A8\u8109\u9A91\u8DE8\u548C\u53F3\u5FC3\u5BA4\u80A5\u539A\uFF0C\u5176\u4E2D\u80BA\u52A8\u8109\u72ED\u7A84\u51B3\u5B9A\u75C5\u7406\u751F\u7406\u3002\u5178\u578B\u8868\u73B0\u4E3A\u9752\u7D2B\u3001\u8E72\u8E1E\u3001\u6775\u72B6\u6307\uFF0CX\u7EBF\u5448\u9774\u5F62\u5FC3\uFF0C\u6613\u53D1\u751F\u7F3A\u6C27\u53D1\u4F5C\u3002",
        heading: "\u7B2C\u4E94\u8282 \u6CD5\u6D1B\u56DB\u8054\u75C7"
      },
      {
        id: "c07p06",
        title: "\u80BA\u52A8\u8109\u74E3\u72ED\u7A84\u7684\u4F53\u5F81",
        summary: "\u80F8\u9AA8\u5DE6\u7F18\u7B2C2\u808B\u95F4\u55B7\u5C04\u6027\u6536\u7F29\u671F\u6742\u97F3\uFF0C\u5411\u9888\u90E8\u4F20\u5BFC\uFF0C\u5E38\u4F34\u9707\u98A4\uFF1B\u53EF\u95FB\u6536\u7F29\u65E9\u671F\u5580\u5587\u97F3\u3001P\u2082\u51CF\u5F31\u3002\u8D85\u58F0\u53EF\u6D4B\u8DE8\u74E3\u538B\u5DEE\u8BC4\u4F30\u72ED\u7A84\u7A0B\u5EA6\uFF0C\u7403\u56CA\u6269\u5F20\u6216\u624B\u672F\u4E3A\u91CD\u8981\u6CBB\u7597\u3002",
        heading: "\u7B2C\u516D\u8282\u80BA\u52A8\u8109\u72ED\u7A84"
      },
      {
        id: "c07p07",
        title: "\u75C5\u6BD2\u6027\u5FC3\u808C\u708E\u7684\u7279\u70B9",
        summary: "\u5E38\u6709\u524D\u9A71\u75C5\u6BD2\u611F\u67D3\u53F2\uFF0C\u8868\u73B0\u4E4F\u529B\u3001\u80F8\u95F7\u3001\u5FC3\u60B8\u7B49\uFF1B\u5FC3\u7535\u56FEST-T\u6539\u53D8\u6216\u5FC3\u5F8B\u5931\u5E38\uFF0C\u5FC3\u808C\u9176\u548C\u808C\u9499\u86CB\u767D\u53EF\u5347\u9AD8\u3002\u8BCA\u65AD\u9700\u6392\u9664\u5176\u4ED6\u5FC3\u810F\u75C5\uFF0C\u6CBB\u7597\u4EE5\u4F11\u606F\u3001\u6539\u5584\u5FC3\u808C\u4EE3\u8C22\u53CA\u5BF9\u75C7\u652F\u6301\u4E3A\u4E3B\u3002",
        heading: "\u7B2C\u4E03\u8282"
      },
      {
        id: "c07p08",
        title: "\u9635\u53D1\u6027\u5BA4\u4E0A\u6027\u5FC3\u52A8\u8FC7\u901F",
        summary: "\u7A81\u53D1\u7A81\u6B62\uFF0C\u5FC3\u7387\u5FEB\u800C\u89C4\u5219\uFF0C\u5A74\u513F\u53EF\u8FBE250\u6B21/\u5206\u4EE5\u4E0A\uFF0CQRS\u6CE2\u591A\u7A84\uFF1B12\u5BFC\u8054\u5FC3\u7535\u56FE\u662F\u8BCA\u65AD\u5FC3\u5F8B\u5931\u5E38\u6700\u7B80\u4FBF\u6709\u6548\u7684\u65B9\u6CD5\u3002\u53EF\u7528ATP\u6216\u666E\u7F57\u5E15\u916E\u590D\u5F8B\uFF0C\u53CD\u590D\u53D1\u4F5C\u8005\u9700\u957F\u671F\u53E3\u670D\u836F\u7269\u3002",
        heading: "\u7B2C\u516B\u8282\u5FC3\u5F8B\u5931\u5E38"
      },
      {
        id: "c07p09",
        title: "\u80BA\u708E\u5408\u5E76\u5FC3\u529B\u8870\u7AED\u7684\u8BC6\u522B",
        summary: "\u652F\u6C14\u7BA1\u80BA\u708E\u60A3\u513F\u51FA\u73B0\u70E6\u8E81\u3001\u53D1\u7EC0\u3001\u547C\u5438\u56F0\u96BE\u7A81\u7136\u52A0\u91CD\uFF0C\u547C\u5438>60\u6B21/\u5206\u3001\u5FC3\u7387>160\u6B21/\u5206\u4E14\u4E0D\u80FD\u7528\u53D1\u70ED\u89E3\u91CA\uFF0C\u809D\u810F\u8FDB\u884C\u6027\u589E\u5927\uFF0C\u63D0\u793A\u5408\u5E76\u5FC3\u529B\u8870\u7AED\u3002",
        heading: "\u7B2C\u4E5D\u8282\u5FC3\u529B\u8870\u7AED"
      },
      {
        id: "c07p10",
        title: "\u5FC3\u529B\u8870\u7AED\u7684\u6CBB\u7597\u539F\u5219",
        summary: "\u79EF\u6781\u53BB\u9664\u75C5\u56E0\u548C\u8BF1\u56E0\uFF0C\u7ED9\u4E88\u9547\u9759\u3001\u5438\u6C27\u3001\u5F3A\u5FC3\uFF08\u5982\u5730\u9AD8\u8F9B\uFF09\u3001\u5229\u5C3F\u548C\u6269\u8840\u7BA1\u836F\u7269\uFF0C\u6539\u5584\u8840\u6D41\u52A8\u529B\u5B66\uFF1B\u540C\u65F6\u6CBB\u7597\u539F\u53D1\u75C5\uFF08\u5982\u80BA\u708E\u3001\u5148\u5929\u6027\u5FC3\u810F\u75C5\uFF09\u3002",
        heading: "\u7B2C\u4E5D\u8282\u5FC3\u529B\u8870\u7AED"
      }
    ]
  },
  {
    id: "sys08",
    chapter: 8,
    name: "\u6CCC\u5C3F\u7CFB\u7EDF\u75BE\u75C5",
    file: "\u89C4\u57F9-\u7B2C08\u7AE0-\u6CCC\u5C3F\u7CFB\u7EDF\u75BE\u75C5.md",
    points: [
      {
        id: "c08p01",
        title: "\u6025\u6027\u94FE\u7403\u83CC\u611F\u67D3\u540E\u80BE\u708E\u7684\u8BC6\u522B",
        summary: "\u524D\u9A71\u94FE\u7403\u83CC\u611F\u67D3\u540E1\uFF5E3\u5468\u8D77\u75C5\uFF0C\u51FA\u73B0\u6C34\u80BF\u3001\u5C11\u5C3F\u3001\u8840\u5C3F\u3001\u9AD8\u8840\u538B\uFF0C\u6C34\u80BF\u591A\u4E3A\u975E\u51F9\u9677\u6027\u3002ASO\u5347\u9AD8\u3001\u8840\u6E05C3\u5728\u53D1\u75C52\uFF5E4\u5468\u5185\u964D\u4F4E\u30018\u5468\u5185\u6062\u590D\u6709\u52A9\u8BCA\u65AD\u3002",
        heading: "\u7B2C\u4E09\u8282\u6025\u6027\u80BE\u708E"
      },
      {
        id: "c08p02",
        title: "\u6025\u6027\u80BE\u708E\u7684\u6CBB\u7597\u4E0E\u9AD8\u8840\u538B\u8111\u75C5",
        summary: "\u6025\u6027\u671F\u5367\u5E8A\u4F11\u606F2\uFF5E3\u5468\uFF0C\u6C34\u80BF\u3001\u9AD8\u8840\u538B\u8005\u9650\u5236\u6C34\u548C\u76D0\uFF0C\u6E05\u9664\u611F\u67D3\u7076\u53EF\u7528\u9752\u9709\u7D2010\uFF5E14\u5929\u3002\u9AD8\u8840\u538B\u8111\u75C5\u9996\u9009\u785D\u666E\u94A0\u9759\u6EF4\u5FEB\u901F\u964D\u538B\uFF0C\u540C\u65F6\u5438\u6C27\u3001\u6B62\u60CA\u3001\u964D\u4F4E\u9885\u5185\u538B\u3002",
        heading: "\u7B2C\u4E09\u8282\u6025\u6027\u80BE\u708E"
      },
      {
        id: "c08p03",
        title: "\u80BE\u75C5\u7EFC\u5408\u5F81\u7684\u56DB\u5927\u7279\u5F81",
        summary: "\u5927\u91CF\u86CB\u767D\u5C3F\u3001\u4F4E\u767D\u86CB\u767D\u8840\u75C7\u3001\u6C34\u80BF\u548C\u9AD8\u80C6\u56FA\u9187\u8840\u75C7\uFF0C\u5176\u4E2D\u5927\u91CF\u86CB\u767D\u5C3F\u548C\u4F4E\u767D\u86CB\u767D\u8840\u75C7\u4E3A\u8BCA\u65AD\u5FC5\u5907\u3002\u5C3F\u86CB\u767D\u5B9A\u6027\u2265+++\u3001\u5B9A\u91CF\u226550 mg/(kg\xB724h)\u3002",
        heading: "\u7B2C\u56DB\u8282\u4E00\u80BE\u75C5\u7EFC\u5408\u5F81"
      },
      {
        id: "c08p04",
        title: "\u6FC0\u7D20\u6CBB\u7597\u4E0E\u6FC0\u7D20\u53CD\u5E94\u5206\u578B",
        summary: "\u521D\u53D1\u9996\u9009\u7CD6\u76AE\u8D28\u6FC0\u7D20\uFF1A\u8DB3\u91CF\u6CFC\u5C3C\u677E60 mg/(m\xB2\xB7d)\u62162 mg/(kg\xB7d)\uFF0C\u6700\u592780 mg/d\u3002\u8DB3\u91CF\u22644\u5468\u5C3F\u86CB\u767D\u8F6C\u9634\u4E3A\u6FC0\u7D20\u654F\u611F\uFF1B>4\u5468\u4ECD\u9633\u6027\u4E3A\u6FC0\u7D20\u8010\u836F\uFF1B\u51CF\u91CF\u6216\u505C\u836F2\u5468\u5185\u590D\u53D1\u4E3A\u6FC0\u7D20\u4F9D\u8D56\u3002",
        heading: "\u7B2C\u56DB\u8282\u4E00\u80BE\u75C5\u7EFC\u5408\u5F81"
      },
      {
        id: "c08p05",
        title: "\u80BE\u75C5\u7EFC\u5408\u5F81\u7684\u5E38\u89C1\u5E76\u53D1\u75C7",
        summary: "\u611F\u67D3\u6700\u5E38\u89C1\uFF08\u4E0A\u547C\u5438\u9053\u611F\u67D3\u3001\u539F\u53D1\u6027\u8179\u819C\u708E\uFF09\uFF0C\u4E5F\u662F\u6B7B\u4EA1\u7684\u4E3B\u8981\u539F\u56E0\uFF1B\u9AD8\u51DD\u72B6\u6001\u53EF\u81F4\u80BE\u9759\u8109\u8840\u6813\u7B49\u8840\u6813\u6813\u585E\uFF1B\u8FD8\u53EF\u51FA\u73B0\u7535\u89E3\u8D28\u7D0A\u4E71\u3001\u4F4E\u8840\u5BB9\u91CF\u4F11\u514B\u548C\u6025\u6027\u80BE\u8870\u7AED\u3002",
        heading: "\u7B2C\u56DB\u8282\u4E00\u80BE\u75C5\u7EFC\u5408\u5F81"
      },
      {
        id: "c08p06",
        title: "\u5355\u7EAF\u578B\u4E0E\u80BE\u708E\u578B\u80BE\u75C5\u7684\u533A\u5206",
        summary: "\u5177\u5907\u4EE5\u4E0B\u4EFB\u4E00\u4E3A\u80BE\u708E\u578B\uFF1A\u8840\u5C3F\u226510\u4E2A/HP\uFF082\u5468\u51853\u6B21\u79BB\u5FC3\u5C3F\uFF09\u3001\u53CD\u590D\u6216\u6301\u7EED\u9AD8\u8840\u538B\u3001\u80BE\u529F\u80FD\u4E0D\u5168\u3001\u8840\u603B\u8865\u4F53\u6216C3\u6301\u7EED\u6216\u53CD\u590D\u964D\u4F4E\uFF1B\u5426\u5219\u4E3A\u5355\u7EAF\u578B\u3002\u80BE\u708E\u578B\u5EFA\u8BAE\u5C3D\u65E9\u80BE\u6D3B\u68C0\u3002",
        heading: "\u7B2C\u56DB\u8282\u4E00\u80BE\u75C5\u7EFC\u5408\u5F81"
      },
      {
        id: "c08p07",
        title: "\u7D2B\u765C\u6027\u80BE\u708E\u7684\u8BCA\u65AD\u4E0E\u968F\u8BBF",
        summary: "\u8FC7\u654F\u6027\u7D2B\u765C\u75C5\u7A0B6\u4E2A\u6708\u5185\u51FA\u73B0\u8840\u5C3F\u548C\uFF08\u6216\uFF09\u86CB\u767D\u5C3F\uFF0C\u8FDE\u7EED2\uFF5E3\u6B21\u5C3F\u68C0\u5F02\u5E38\u53EF\u8BCA\u65AD\u300297%\u80BE\u635F\u5BB3\u53D1\u751F\u5728\u8D77\u75C56\u4E2A\u6708\u5185\u300185%\u57284\u5468\u5185\uFF0C\u6545\u5C3F\u5E38\u89C4\u968F\u8BBF\u81F3\u5C116\u4E2A\u6708\u3002",
        heading: "\u7B2C\u4E94\u8282\u7D2B\u765C\u6027\u80BE\u708E"
      },
      {
        id: "c08p08",
        title: "\u7D2B\u765C\u6027\u80BE\u708E\u7684\u6CBB\u7597\u7B56\u7565",
        summary: "\u5B64\u7ACB\u6027\u8840\u5C3F\u968F\u8BBF\u89C2\u5BDF\uFF1B\u5B64\u7ACB\u6027\u86CB\u767D\u5C3F\u6216\u8F7B\u4E2D\u5EA6\u86CB\u767D\u5C3F\u53EF\u7528ACEI/ARB\uFF1B\u80BE\u75C5\u6C34\u5E73\u86CB\u767D\u5C3F\u6216\u6025\u8FDB\u6027\u80BE\u708E\u9700\u7CD6\u76AE\u8D28\u6FC0\u7D20\u8054\u5408\u514D\u75AB\u6291\u5236\u5242\uFF0C\u5E76\u5C3D\u65E9\u80BE\u6D3B\u68C0\u6307\u5BFC\u6CBB\u7597\u3002",
        heading: "\u7B2C\u4E94\u8282\u7D2B\u765C\u6027\u80BE\u708E"
      },
      {
        id: "c08p09",
        title: "\u5B64\u7ACB\u6027\u8840\u5C3F\u7684\u7279\u70B9\u4E0E\u5904\u7406",
        summary: "\u4EC5\u6709\u80BE\u5C0F\u7403\u6E90\u6027\u8840\u5C3F\uFF0C\u65E0\u6C34\u80BF\u3001\u86CB\u767D\u5C3F\u3001\u9AD8\u8840\u538B\u548C\u80BE\u529F\u80FD\u51CF\u9000\u3002\u4E00\u822C\u9884\u540E\u597D\uFF0C\u65E0\u9700\u7279\u6B8A\u6CBB\u7597\uFF0C\u4F46\u9700\u5B9A\u671F\u968F\u8BBF\uFF1B\u9633\u6027\u5BB6\u65CF\u53F2\u3001\u955C\u4E0B\u8840\u5C3F>6\u4E2A\u6708\u6216\u518D\u53D1\u8089\u773C\u8840\u5C3F\u4F34\u5F02\u5E38\u8005\u8003\u8651\u80BE\u6D3B\u68C0\u3002",
        heading: "\u7B2C\u516D\u8282 \u5B64\u7ACB\u6027\u8840\u5C3F"
      },
      {
        id: "c08p10",
        title: "\u8840\u5C3F\u7684\u5B9A\u4E49\u4E0E\u6765\u6E90\u5224\u65AD",
        summary: "\u79BB\u5FC3\u5C3F\u6C89\u6E23\u955C\u68C0\u7EA2\u7EC6\u80DE\u22653\u4E2A/HP\u4E3A\u955C\u4E0B\u8840\u5C3F\uFF1B\u51FA\u8840\u91CF>1 ml/L\u5C3F\u53EF\u89C1\u8089\u773C\u8840\u5C3F\u3002\u5C3F\u53D8\u5F62\u7EA2\u7EC6\u80DE>30%\u63D0\u793A\u80BE\u5C0F\u7403\u6E90\u6027\uFF0C<15%\u8003\u8651\u975E\u80BE\u5C0F\u7403\u6E90\u6027\u3002",
        heading: "\u7B2C\u516D\u8282 \u5B64\u7ACB\u6027\u8840\u5C3F"
      }
    ]
  },
  {
    id: "sys09",
    chapter: 9,
    name: "\u8840\u6DB2\u53CA\u80BF\u7624\u75BE\u75C5",
    file: "\u89C4\u57F9-\u7B2C09\u7AE0-\u8840\u6DB2\u53CA\u80BF\u7624\u75BE\u75C5.md",
    points: [
      {
        id: "c09p01",
        title: "\u7F3A\u94C1\u6027\u8D2B\u8840\u7684\u7279\u70B9\u4E0E\u5206\u671F",
        summary: "6\uFF5E24\u4E2A\u6708\u5A74\u5E7C\u513F\u53D1\u75C5\u7387\u6700\u9AD8\uFF0C\u5448\u5C0F\u7EC6\u80DE\u4F4E\u8272\u7D20\u6027\u8D2B\u8840\u3002\u7F3A\u94C1\u7ECF\u5386\u94C1\u51CF\u5C11\u671F\uFF08ID\uFF09\u3001\u7EA2\u7EC6\u80DE\u751F\u6210\u7F3A\u94C1\u671F\uFF08IDE\uFF09\u548C\u7F3A\u94C1\u6027\u8D2B\u8840\u671F\uFF08IDA\uFF09\uFF1B\u8840\u6E05\u94C1\u86CB\u767D\u964D\u4F4E\u662FID\u671F\u7684\u654F\u611F\u6307\u6807\u3002",
        heading: "\u7B2C\u4E8C\u8282 \u8425\u517B\u6027\u7F3A\u94C1\u6027\u8D2B\u8840"
      },
      {
        id: "c09p02",
        title: "\u7F3A\u94C1\u6027\u8D2B\u8840\u7684\u94C1\u4EE3\u8C22\u4E0E\u8865\u94C1",
        summary: "\u8840\u6E05\u94C1\u86CB\u767D<12 \u03BCg/L\u63D0\u793A\u7F3A\u94C1\uFF0CIDE\u671FFEP\u5347\u9AD8\uFF1BIDA\u671F\u8840\u6E05\u94C1\u548C\u8F6C\u94C1\u86CB\u767D\u9971\u548C\u5EA6\u964D\u4F4E\u3001\u603B\u94C1\u7ED3\u5408\u529B\u5347\u9AD8\u3002\u53E3\u670D\u5143\u7D20\u94C1\u6BCF\u65E54\uFF5E6 mg/kg\uFF0C\u52063\u6B21\uFF0C\u4E24\u9910\u4E4B\u95F4\u670D\u7528\u5438\u6536\u8F83\u597D\u3002",
        heading: "\u7B2C\u4E8C\u8282 \u8425\u517B\u6027\u7F3A\u94C1\u6027\u8D2B\u8840"
      },
      {
        id: "c09p03",
        title: "\u5DE8\u5E7C\u7EA2\u7EC6\u80DE\u6027\u8D2B\u8840\u7684\u7279\u70B9",
        summary: "\u7531\u7EF4\u751F\u7D20B\u2081\u2082\u548C\uFF08\u6216\uFF09\u53F6\u9178\u7F3A\u4E4F\u5F15\u8D77\uFF0C\u5448\u5927\u7EC6\u80DE\u6027\u8D2B\u8840\uFF08MCV>90 fl\u3001MCH>32 pg\uFF09\uFF0C\u9AA8\u9AD3\u7EA2\u7CFB\u3001\u7C92\u7CFB\u5DE8\u5E7C\u53D8\u3002B\u2081\u2082\u7F3A\u4E4F\u53EF\u4F34\u795E\u7ECF\u7CBE\u795E\u75C7\u72B6\uFF0C\u5982\u8868\u60C5\u5446\u6EDE\u3001\u53CD\u5E94\u8FDF\u949D\u3001\u5C11\u54ED\u4E0D\u7B11\u3001\u8FD0\u52A8\u53D1\u80B2\u5012\u9000\u3002",
        heading: "\u7B2C\u4E09\u8282 \u5DE8\u5E7C\u7EA2\u7EC6\u80DE\u6027\u8D2B\u8840"
      },
      {
        id: "c09p04",
        title: "\u5DE8\u5E7C\u7EA2\u7EC6\u80DE\u6027\u8D2B\u8840\u7684\u6CBB\u7597",
        summary: "\u8865\u5145\u7EF4\u751F\u7D20B\u2081\u2082\uFF08500\uFF5E1000 \u03BCg\u808C\u6CE8\uFF09\u548C\u53F6\u9178\uFF1B\u5355\u7EAFB\u2081\u2082\u7F3A\u4E4F\u8005\u4EE5\u8865B\u2081\u2082\u4E3A\u4E3B\uFF0C\u53F6\u9178\u5BF9\u795E\u7ECF\u7CFB\u7EDF\u75C7\u72B6\u65E0\u6548\u3002\u8865\u5145B\u2081\u2082\u540E6\uFF5E7\u5C0F\u65F6\u9AA8\u9AD3\u5DE8\u5E7C\u7EA2\u7EC6\u80DE\u5373\u53EF\u8F6C\u4E3A\u6B63\u5E38\u5E7C\u7EA2\u7EC6\u80DE\u3002",
        heading: "\u7B2C\u4E09\u8282 \u5DE8\u5E7C\u7EA2\u7EC6\u80DE\u6027\u8D2B\u8840"
      },
      {
        id: "c09p05",
        title: "ITP\u7684\u8BCA\u65AD\u5FC5\u8981\u6307\u6807",
        summary: "\u9664\u5355\u7EAF\u8840\u5C0F\u677F\u51CF\u5C11\uFF08<100\xD710\u2079/L\uFF09\u5916\uFF0C\u7EA2\u7EC6\u80DE\u3001\u767D\u7EC6\u80DE\u53CA\u5206\u7C7B\u6B63\u5E38\uFF0C\u5916\u5468\u8840\u6D82\u7247\u8840\u5C0F\u677F\u5F62\u6001\u57FA\u672C\u6B63\u5E38\u6216\u4F53\u79EF\u504F\u5927\uFF1B\u65E0\u5176\u4ED6\u5168\u8EAB\u75C7\u72B6\u3002\u5177\u5907\u5178\u578B\u8868\u73B0\u8005\u9AA8\u9AD3\u7A7F\u523A\u5E76\u975E\u5FC5\u9700\u3002",
        heading: "\u7B2C\u56DB\u8282 \u514D\u75AB\u6027\u8840\u5C0F\u677F\u51CF\u5C11\u75C7"
      },
      {
        id: "c09p06",
        title: "ITP\u7684\u4E00\u7EBF\u6CBB\u7597",
        summary: "\u8840\u5C0F\u677F<30\xD710\u2079/L\u6216\u51FA\u8840\u660E\u663E\u8005\u53EF\u4E00\u7EBF\u6CBB\u7597\uFF1A\u5927\u5242\u91CF\u9759\u8109\u4E19\u79CD\u7403\u86CB\u767D0.4\uFF5E0.5 g/(kg\xB7d)\xD75\u5929\uFF0C\u6216\u6CFC\u5C3C\u677E1.5\uFF5E2 mg/(kg\xB7d)\u5206\u6B21\u53E3\u670D\uFF08\u62164 mg/kg/d\xD74\u5929\uFF09\uFF0C\u7597\u7A0B\u4E00\u822C\u4E0D\u8D85\u8FC74\u5468\u3002\u65E0\u6216\u8F7B\u5FAE\u51FA\u8840\u53EF\u5148\u89C2\u5BDF\u3002",
        heading: "\u7B2C\u56DB\u8282 \u514D\u75AB\u6027\u8840\u5C0F\u677F\u51CF\u5C11\u75C7"
      },
      {
        id: "c09p07",
        title: "ITP\u7684\u4E34\u5E8A\u5206\u671F",
        summary: "\u65B0\u8BCA\u65ADITP\uFF1A\u786E\u8BCA\u540E<3\u4E2A\u6708\uFF1B\u6301\u7EED\u6027ITP\uFF1A3\uFF5E12\u4E2A\u6708\uFF1B\u6162\u6027ITP\uFF1A>12\u4E2A\u6708\u3002\u7EA630%\u513F\u7AE5ITP\u53EF\u57281\u5E74\u5185\u81EA\u7136\u6062\u590D\uFF0C\u65E0\u51FA\u8840\u4E14\u8840\u5C0F\u677F\u7A33\u5B9A\u65F6\u53EF\u505C\u836F\u89C2\u5BDF\u3002",
        heading: "\u7B2C\u56DB\u8282 \u514D\u75AB\u6027\u8840\u5C0F\u677F\u51CF\u5C11\u75C7"
      },
      {
        id: "c09p08",
        title: "\u6DCB\u5DF4\u7624\u7684\u4E34\u5E8A\u4E0E\u75C5\u7406\u7279\u70B9",
        summary: "\u4EE5\u65E0\u75DB\u6027\u3001\u8FDB\u884C\u6027\u6DCB\u5DF4\u7ED3\u80BF\u5927\u4E3A\u4E3B\u8981\u8868\u73B0\uFF0C\u9888\u90E8\u6700\u591A\u89C1\uFF0C\u53EF\u4F34\u53D1\u70ED\u3001\u76D7\u6C57\u3001\u4F53\u91CD\u51CF\u8F7B\uFF08B\u75C7\u72B6\uFF09\u3002\u75C5\u7406\u5206\u970D\u5947\u91D1\u6DCB\u5DF4\u7624\uFF08HL\uFF09\u548C\u975E\u970D\u5947\u91D1\u6DCB\u5DF4\u7624\uFF08NHL\uFF09\uFF0C\u513F\u7AE5\u4EE5NHL\u4E3A\u4E3B\uFF0870%\uFF5E80%\uFF09\uFF1B\u786E\u8BCA\u9760\u6D3B\u68C0\u75C5\u7406\u3002",
        heading: "\u7B2C\u516D\u8282\u6DCB\u5DF4\u7624"
      },
      {
        id: "c09p09",
        title: "\u513F\u7AE5\u6DCB\u5DF4\u7624\u7684\u6CBB\u7597\u539F\u5219",
        summary: "\u6CBB\u7597\u5EFA\u7ACB\u5728\u51C6\u786E\u75C5\u7406\u8BCA\u65AD\u548C\u5206\u671F\u57FA\u7840\u4E0A\u3002\u6210\u719FB\u7EC6\u80DENHL\u91C7\u7528\u77ED\u7597\u7A0B\u9AD8\u5F3A\u5EA6\u65B9\u6848\uFF1BT/B\u6DCB\u5DF4\u6BCD\u7EC6\u80DE\u6DCB\u5DF4\u7624\u4EE5\u6025\u6027\u6DCB\u5DF4\u7EC6\u80DE\u767D\u8840\u75C5\u65B9\u6848\u4E3A\u57FA\u7840\uFF1BHL\u5316\u7597\u6548\u679C\u4E0D\u6EE1\u610F\u65F6\u53EF\u5C40\u90E8\u653E\u7597\u3002",
        heading: "\u7B2C\u516D\u8282\u6DCB\u5DF4\u7624"
      },
      {
        id: "c09p10",
        title: "\u8D2B\u8840\u7684\u4E25\u91CD\u7A0B\u5EA6\u5206\u5EA6",
        summary: "\u6309\u8840\u7EA2\u86CB\u767D\u6D53\u5EA6\u5206\u5EA6\uFF1A\u8F7B\u5EA6\u4E3A90 g/L\u81F3\u76F8\u5E94\u5E74\u9F84\u6B63\u5E38\u4E0B\u9650\uFF0C\u4E2D\u5EA660\uFF5E89 g/L\uFF0C\u91CD\u5EA630\uFF5E59 g/L\uFF0C\u6781\u91CD\u5EA6<30 g/L\u3002\u6781\u91CD\u5EA6\u8D2B\u8840\u5E38\u5408\u5E76\u8D2B\u8840\u6027\u5FC3\u810F\u75C5\uFF0C\u9700\u7D27\u6025\u8BC4\u4F30\u3002",
        heading: "\u7B2C\u4E00\u8282\u6982"
      }
    ]
  },
  {
    id: "sys10",
    chapter: 10,
    name: "\u795E\u7ECF\u7CFB\u7EDF\u75BE\u75C5",
    file: "\u89C4\u57F9-\u7B2C10\u7AE0-\u795E\u7ECF\u7CFB\u7EDF\u75BE\u75C5.md",
    points: [
      {
        id: "c10p01",
        title: "\u766B\u75EB\u7684\u4E34\u5E8A\u8BCA\u65AD\u6761\u4EF6",
        summary: "\u81F3\u5C112\u6B21\u975E\u8BF1\u53D1\u6027\u53D1\u4F5C\u4E14\u95F4\u9694>24\u5C0F\u65F6\uFF0C\u6216\u9996\u6B21\u53D1\u4F5C\u540E10\u5E74\u518D\u53D1\u98CE\u9669\u226560%\uFF0C\u6216\u5B58\u5728\u660E\u786E\u7684\u766B\u75EB\u7EFC\u5408\u5F81\u3002\u8BE6\u7EC6\u75C5\u53F2\u548C\u8111\u7535\u56FE\u662F\u8BCA\u65AD\u4E0E\u5206\u7C7B\u7684\u6700\u91CD\u8981\u73AF\u8282\u3002",
        heading: "\u7B2C\u4E8C\u8282\u766B"
      },
      {
        id: "c10p02",
        title: "\u766B\u75EB\u7684\u9009\u836F\u539F\u5219",
        summary: "\u836F\u7269\u9009\u62E9\u4E3B\u8981\u4F9D\u636E\u53D1\u4F5C\u7C7B\u578B\u53CA\u766B\u75EB\u7EFC\u5408\u5F81\u7C7B\u578B\uFF1A\u5168\u9762\u5F3A\u76F4\u9635\u631B\u53D1\u4F5C\u53EF\u9009\u4E19\u620A\u9178\u3001\u62C9\u83AB\u4E09\u55EA\u3001\u5DE6\u4E59\u62C9\u897F\u5766\u7B49\uFF1B\u513F\u7AE5\u5931\u795E\u766B\u75EB\u9996\u9009\u4E19\u620A\u9178\u6216\u4E59\u7425\u80FA\u3002\u9700\u4E2A\u4F53\u5316\u5E76\u89C4\u5F8B\u968F\u8BBF\u3002",
        heading: "\u7B2C\u4E8C\u8282\u766B"
      },
      {
        id: "c10p03",
        title: "\u8111\u6027\u762B\u75EA\u7684\u6838\u5FC3\u7279\u5F81",
        summary: "\u80CE\u513F\u671F\u6216\u5A74\u5E7C\u513F\u671F\u975E\u8FDB\u884C\u6027\u8111\u635F\u4F24\u6240\u81F4\uFF0C\u4EE5\u6301\u7EED\u5B58\u5728\u7684\u4E2D\u67A2\u6027\u8FD0\u52A8\u548C\u59FF\u52BF\u53D1\u80B2\u969C\u788D\u3001\u6D3B\u52A8\u53D7\u9650\u4E3A\u6838\u5FC3\uFF0C\u5E38\u4F34\u611F\u89C9\u3001\u8BA4\u77E5\u3001\u4EA4\u6D41\u969C\u788D\u53CA\u766B\u75EB\u3002\u6CBB\u7597\u4EE5\u529F\u80FD\u8BAD\u7EC3\u4E3A\u6838\u5FC3\u7684\u5EB7\u590D\uFF0CGMFM\u7528\u4E8E\u8BC4\u5B9A\u7597\u6548\u3002",
        heading: "\u7B2C\u4E09\u8282\u8111\u6027\u762B\u75EA"
      },
      {
        id: "c10p04",
        title: "\u8111\u762B\u7684\u8BCA\u65AD\u8981\u70B9",
        summary: "\u75C7\u72B6\u51FA\u73B0\u65E9\uFF0C\u5A74\u513F\u671F\u5373\u6709\u8FD0\u52A8\u53D1\u80B2\u843D\u540E\u6216\u5F02\u5E38\u59FF\u52BF\uFF1B\u8BE6\u7EC6\u56F4\u4EA7\u671F\u75C5\u53F2\uFF08\u65E9\u4EA7\u3001\u7F3A\u6C27\u7F3A\u8840\u6027\u8111\u75C5\uFF09\u548C\u795E\u7ECF\u7CFB\u7EDF\u68C0\u67E5\u662F\u8BCA\u65AD\u4E3B\u8981\u4F9D\u636E\uFF1B\u5F71\u50CF\u5B66\u6709\u52A9\u660E\u786E\u635F\u4F24\uFF0C\u9700\u6392\u9664\u8FDB\u884C\u6027\u75BE\u75C5\u3002",
        heading: "\u7B2C\u4E09\u8282\u8111\u6027\u762B\u75EA"
      },
      {
        id: "c10p05",
        title: "\u6025\u6027\u810A\u9AD3\u708E\u7684\u7279\u70B9",
        summary: "\u5E38\u5728\u524D1\uFF5E3\u5468\u6709\u75C5\u6BD2\u611F\u67D3\u6216\u75AB\u82D7\u63A5\u79CD\u53F2\uFF0C\u6025\u6027\u8D77\u75C5\u5E76\u8FC5\u901F\u51FA\u73B0\u810A\u9AD3\u6A2A\u8D2F\u6027\u635F\u5BB3\uFF1B\u8111\u810A\u6DB2\u7EC6\u80DE\u3001\u86CB\u767D\u8F7B\u5EA6\u589E\u9AD8\uFF0CMRI\u662F\u9996\u9009\u5F71\u50CF\u68C0\u67E5\u3002\u6025\u6027\u671F\u4EE5\u7CD6\u76AE\u8D28\u6FC0\u7D20\u4E3A\u4E3B\uFF0C\u5C3D\u65E9\u5EB7\u590D\u5E76\u9632\u8925\u75AE\u3001\u80BA\u708E\u3002",
        heading: "\u7B2C\u56DB\u8282"
      },
      {
        id: "c10p06",
        title: "\u75C5\u6BD2\u6027\u8111\u708E\u7684\u8BCA\u65AD\u7EBF\u7D22",
        summary: "\u53D1\u70ED\u4F34\u610F\u8BC6\u969C\u788D\u3001\u7CBE\u795E\u884C\u4E3A\u5F02\u5E38\u3001\u60CA\u53A5\u6216\u5C40\u7076\u6027\u795E\u7ECF\u4F53\u5F81\uFF0C\u8111\u819C\u523A\u6FC0\u5F81\u53EF\u9633\u6027\u3002\u8111\u810A\u6DB2\u7EC6\u80DE\u6570\u8F7B\u4E2D\u5EA6\u589E\u591A\uFF08\u65E9\u671F\u4E2D\u6027\u3001\u540E\u4EE5\u6DCB\u5DF4\u4E3A\u4E3B\uFF09\u3001\u7CD6\u6B63\u5E38\uFF1B\u75C5\u539F\u5B66/PCR\u6709\u52A9\u786E\u8BCA\u3002",
        heading: "\u7B2C\u4E94\u8282 \u75C5\u6BD2\u6027\u8111\u708E"
      },
      {
        id: "c10p07",
        title: "\u75C5\u6BD2\u6027\u8111\u708E\u7684\u6CBB\u7597\u4E0E\u8170\u7A7F\u610F\u4E49",
        summary: "\u8170\u7A7F\u8111\u810A\u6DB2\u68C0\u67E5\u662F\u8BCA\u65AD\u6216\u6392\u9664\u4E2D\u67A2\u795E\u7ECF\u7CFB\u7EDF\u611F\u67D3\u6700\u91CD\u8981\u7684\u8BC1\u636E\u3002\u9664\u75B1\u75B9\u75C5\u6BD2\u611F\u67D3\u53EF\u7528\u963F\u6614\u6D1B\u97E6\u5916\uFF0C\u591A\u6570\u75C5\u6BD2\u6027\u8111\u708E\u7F3A\u4E4F\u7279\u6548\u6CBB\u7597\uFF0C\u4EE5\u7EF4\u6301\u5185\u73AF\u5883\u3001\u63A7\u5236\u60CA\u53A5\u548C\u9AD8\u70ED\u7B49\u5BF9\u75C7\u652F\u6301\u4E3A\u4E3B\u3002",
        heading: "\u7B2C\u4E94\u8282 \u75C5\u6BD2\u6027\u8111\u708E"
      },
      {
        id: "c10p08",
        title: "\u5316\u8113\u6027\u8111\u819C\u708E\u7684\u8BC6\u522B\u4E0E\u75C5\u539F\u5B66\u68C0\u67E5",
        summary: "2\u5C81\u4EE5\u5185\u53D1\u75C5\u7EA6\u536075%\uFF0C\u9AD8\u5CF06\uFF5E12\u4E2A\u6708\u3002\u53D1\u70ED\u3001\u8111\u819C\u523A\u6FC0\u5F81\u3001\u9885\u5185\u538B\u589E\u9AD8\u3001\u60CA\u53A5\u548C\u610F\u8BC6\u969C\u788D\u662F\u91CD\u8981\u7EBF\u7D22\uFF1B\u8170\u7A7F\u8111\u810A\u6DB2\u7EC6\u80DE\u6570\u660E\u663E\u589E\u9AD8\u3001\u591A\u6838\u4E3A\u4E3B\u3001\u86CB\u767D\u589E\u9AD8\u3001\u7CD6\u964D\u4F4E\u3002\u6297\u751F\u7D20\u4F7F\u7528\u524D\u5E94\u7559\u53D6\u8840\u548C\u8111\u810A\u6DB2\u57F9\u517B\u3002",
        heading: "\u7B2C\u516D\u8282 \u5316\u8113\u6027\u8111\u819C\u708E"
      },
      {
        id: "c10p09",
        title: "\u5316\u8111\u7684\u7ECF\u9A8C\u6CBB\u7597\u4E0E\u5E76\u53D1\u75C7",
        summary: "\u75C5\u539F\u672A\u660E\u65F6\u7ECF\u9A8C\u6027\u9009\u5927\u5242\u91CF\u9752\u9709\u7D20\u8054\u5408\u7B2C\u4E09\u4EE3\u5934\u5B62\u83CC\u7D20\uFF0C\u65E9\u671F\u77ED\u7A0B\u7CD6\u76AE\u8D28\u6FC0\u7D20\u53EF\u51CF\u5C11\u540E\u9057\u75C7\u3002\u6CBB\u7597\u4E2D\u4F53\u6E29\u4E0D\u9000\u6216\u75C7\u72B6\u53CD\u590D\u9700\u8B66\u60D5\u786C\u819C\u4E0B\u79EF\u6DB2\u3001\u8111\u5BA4\u819C\u708E\u3001\u8111\u79EF\u6C34\uFF0C\u5E76\u53CA\u65F6\u5F71\u50CF\u5B66\u68C0\u67E5\u3002",
        heading: "\u7B2C\u516D\u8282 \u5316\u8113\u6027\u8111\u819C\u708E"
      },
      {
        id: "c10p10",
        title: "\u5409\u5170-\u5DF4\u96F7\u7EFC\u5408\u5F81\u7684\u8BC6\u522B\u4E0E\u6CBB\u7597",
        summary: "\u6025\u6027\u5BF9\u79F0\u6027\u3001\u5F1B\u7F13\u6027\u3001\u4E0A\u5347\u6027\u762B\u75EA\uFF0C1\u5468\u5DE6\u53F3\u8FBE\u9AD8\u5CF0\uFF0C\u53EF\u7D2F\u53CA\u547C\u5438\u808C\u548C\u9885\u795E\u7ECF\uFF1B\u8111\u810A\u6DB2\u53EF\u89C1\u86CB\u767D-\u7EC6\u80DE\u5206\u79BB\u3002\u65E9\u671F\uFF081\u5468\u5185\uFF09\u5927\u5242\u91CFIVIG\u53EF\u5EF6\u7F13\u8FDB\u5C55\uFF0C\u547C\u5438\u808C\u53D7\u7D2F\u9700\u673A\u68B0\u901A\u6C14\uFF0C\u5E76\u5C3D\u65E9\u5EB7\u590D\u3002",
        heading: "\u7B2C\u4E03\u8282 \u6025\u6027\u708E\u75C7\u6027\u591A\u53D1\u6027\u795E\u7ECF\u6839\u795E\u7ECF\u708E"
      },
      {
        id: "c10p11",
        title: "\u5047\u6027\u80A5\u5927\u578B\u808C\u8425\u517B\u4E0D\u826F\uFF08DMD\uFF09",
        summary: "DMD\u662F\u513F\u7AE5\u6700\u5E38\u89C1\u7684\u808C\u75C5\uFF0C\u7537\u7AE5\u591A\u89C1\uFF0C\u8868\u73B0\u4E3A\u5BF9\u79F0\u6027\u4E0B\u80A2\u8FD1\u7AEF\u65E0\u529B\u3001\u6613\u8DCC\u5012\u3001\u4E0A\u53F0\u9636\u56F0\u96BE\u3001Gowers\u5F81\u53CA\u8153\u80A0\u808C\u5047\u6027\u80A5\u5927\uFF0C\u8840\u6E05CK/AST\u663E\u8457\u5347\u9AD8\u30025\u5C81\u4EE5\u4E0A\u53EF\u53E3\u670D\u6CFC\u5C3C\u677E0.75 mg/(kg\xB7d)\u5EF6\u7F13\u8FDB\u5C55\uFF0C\u9700\u76D1\u6D4B\u5FC3\u808C\u548C\u547C\u5438\u529F\u80FD\u3002",
        heading: "\u7B2C\u516B\u8282"
      }
    ]
  },
  {
    id: "sys11",
    chapter: 11,
    name: "\u98CE\u6E7F\u514D\u75AB\u6027\u75BE\u75C5",
    file: "\u89C4\u57F9-\u7B2C11\u7AE0-\u98CE\u6E7F\u514D\u75AB\u6027\u75BE\u75C5.md",
    points: [
      {
        id: "c11p01",
        title: "\u98CE\u6E7F\u70ED\u7684\u75C5\u56E0\u4E0E\u4E94\u5927\u8868\u73B0",
        summary: "A\u7EC4\u03B2\u6EB6\u8840\u6027\u94FE\u7403\u83CC\u54BD\u5CE1\u708E\u611F\u67D3\u540E\u7684\u514D\u75AB\u6027\u708E\u6027\u75BE\u75C5\uFF0C\u4E3B\u8981\u7D2F\u53CA\u5FC3\u810F\u548C\u5173\u8282\u3002\u4E94\u5927\u8868\u73B0\u4E3A\u5FC3\u810F\u708E\u3001\u5173\u8282\u708E\u3001\u76AE\u4E0B\u7ED3\u8282\u3001\u73AF\u5F62\u7EA2\u6591\u548C\u821E\u8E48\u75C5\uFF1B\u5FC3\u810F\u708E\u6700\u4E25\u91CD\uFF0C\u53CD\u590D\u53D1\u4F5C\u53EF\u81F4\u98CE\u6E7F\u6027\u5FC3\u74E3\u819C\u75C5\u3002",
        heading: "\u7B2C\u4E8C\u8282\u4E00 \u98CE \u6E7F\u4E00 \u70ED"
      },
      {
        id: "c11p02",
        title: "\u98CE\u6E7F\u70ED\u7684\u6CBB\u7597\u4E0E\u9884\u9632",
        summary: "\u6CBB\u7597\u5305\u62EC\u6297\u611F\u67D3\uFF08\u9752\u9709\u7D20\u6E05\u9664\u94FE\u7403\u83CC\uFF09\u3001\u6297\u98CE\u6E7F\uFF08\u65E0\u5FC3\u810F\u708E\u8005\u7528\u963F\u53F8\u5339\u6797\uFF0C\u5FC3\u810F\u708E\u65F6\u7528\u7CD6\u76AE\u8D28\u6FC0\u7D20\uFF09\u53CA\u5BF9\u75C7\u652F\u6301\uFF1B\u9700\u957F\u6548\u9752\u9709\u7D20\u4E8C\u7EA7\u9884\u9632\uFF0C\u9632\u6B62\u590D\u53D1\u3002",
        heading: "\u7B2C\u4E8C\u8282\u4E00 \u98CE \u6E7F\u4E00 \u70ED"
      },
      {
        id: "c11p03",
        title: "\u5E7C\u5E74\u7279\u53D1\u6027\u5173\u8282\u708E\uFF08JIA\uFF09\u7684\u8BCA\u65AD",
        summary: "JIA\u662F<16\u5C81\u8D77\u75C5\u3001\u5355\u5173\u8282\u6216\u591A\u5173\u8282\u708E\u6301\u7EED\u22656\u5468\u5E76\u6392\u9664\u5176\u4ED6\u539F\u56E0\u7684\u6162\u6027\u6ED1\u819C\u708E\uFF0C\u4E3A\u6392\u4ED6\u6027\u8BCA\u65AD\uFF0C\u65E0\u7279\u5F02\u6027\u5B9E\u9A8C\u5BA4\u68C0\u67E5\u3002\u5206\u5168\u8EAB\u578B\u3001\u5C11\u5173\u8282\u578B\u3001\u591A\u5173\u8282\u578B\u7B49\uFF0C\u6CBB\u7597\u5305\u62ECNSAIDs\u3001\u7532\u6C28\u8776\u5464\u7B49DMARDs\uFF0C\u91CD\u75C7\u7528\u6FC0\u7D20\u6216\u751F\u7269\u5236\u5242\u3002",
        heading: "\u7B2C\u4E09\u8282"
      },
      {
        id: "c11p04",
        title: "JIA\u5404\u4E9A\u578B\u7684\u7279\u70B9",
        summary: "\u5C11\u5173\u8282\u578B\u6700\u5E38\u7D2F\u53CA\u819D\u3001\u8E1D\u7B49\u5927\u5173\u8282\uFF0C\u867D\u9884\u540E\u8F83\u597D\u4F46\u9700\u5B9A\u671F\u773C\u79D1\u7B5B\u67E5\u4EE5\u65E9\u671F\u53D1\u73B0\u6162\u6027\u8461\u8404\u819C\u708E\uFF1B\u5168\u8EAB\u578B\u4EE5\u5F1B\u5F20\u70ED\u3001\u968F\u53D1\u70ED\u6D88\u957F\u7684\u76AE\u75B9\u3001\u5173\u8282\u708E\u53CA\u809D\u813E\u6DCB\u5DF4\u7ED3\u80BF\u5927\u4E3A\u7279\u5F81\uFF1B\u591A\u5173\u8282\u578B\u53EF\u6709\u7C7B\u98CE\u6E7F\u56E0\u5B50\u9633\u6027\u3002",
        heading: "\u7B2C\u4E09\u8282"
      },
      {
        id: "c11p05",
        title: "\u513F\u7AE5SLE\u7684\u4E34\u5E8A\u7279\u70B9",
        summary: "\u9752\u6625\u671F\u5973\u6027\u591A\u89C1\uFF0C\u7537\u5973\u6BD4\u4F8B\u7EA61:9\uFF1B\u591A\u7CFB\u7EDF\u635F\u5BB3\u4F34\u591A\u79CD\u81EA\u8EAB\u6297\u4F53\u3002\u9762\u90E8\u8776\u5F62\u7EA2\u6591\u662F\u6807\u5FD7\u6027\u8868\u73B0\uFF0C\u80BE\u810F\u662F\u6700\u5E38\u53D7\u7D2F\u4E14\u8F83\u4E25\u91CD\u7684\u5668\u5B98\u4E4B\u4E00\uFF1B\u513F\u7AE5SLE\u901A\u5E38\u6BD4\u6210\u4EBA\u66F4\u91CD\u3002",
        heading: "\u7B2C\u56DB\u8282 \u7CFB\u7EDF\u6027\u7EA2\u6591\u72FC\u75AE"
      },
      {
        id: "c11p06",
        title: "\u513F\u7AE5SLE\u7684\u8BCA\u65AD\u4E0E\u6CBB\u7597\u7EBF\u7D22",
        summary: "\u591A\u7CFB\u7EDF\u635F\u5BB3\u7684\u9752\u6625\u671F\u5973\u6027\u5E94\u60F3\u5230SLE\uFF1BANA\u9633\u6027\u3001\u6297dsDNA\u9633\u6027\u3001\u8865\u4F53C3\u4E0B\u964D\u53CA\u8840\u7EC6\u80DE\u51CF\u5C11\u6709\u52A9\u8BCA\u65AD\u3002\u6CBB\u7597\u4EE5\u7CD6\u76AE\u8D28\u6FC0\u7D20\u4E3A\u57FA\u7840\uFF0C\u5FC5\u8981\u65F6\u52A0\u7528\u514D\u75AB\u6291\u5236\u5242\u6216\u751F\u7269\u5236\u5242\u3002",
        heading: "\u7B2C\u56DB\u8282 \u7CFB\u7EDF\u6027\u7EA2\u6591\u72FC\u75AE"
      },
      {
        id: "c11p07",
        title: "\u8FC7\u654F\u6027\u7D2B\u765C\u7684\u4E34\u5E8A\u8BC6\u522B",
        summary: "\u513F\u7AE5\u6700\u5E38\u89C1\u7684\u5C0F\u8840\u7BA1\u708E\uFF0C\u4E3AIgA\u514D\u75AB\u590D\u5408\u7269\u75BE\u75C5\u3002\u5178\u578B\u76AE\u75B9\u4E3A\u53CC\u4E0B\u80A2\u4F38\u4FA7\u548C\u81C0\u90E8\u5BF9\u79F0\u3001\u9AD8\u51FA\u76AE\u9762\u3001\u538B\u4E4B\u4E0D\u892A\u8272\u7684\u53EF\u89E6\u6027\u7D2B\u765C\uFF1B\u53EF\u4F34\u5173\u8282\u75DB\u3001\u8179\u75DB\u3001\u4FBF\u8840\u53CA\u8840\u5C3F/\u86CB\u767D\u5C3F\uFF0C\u8840\u5C0F\u677F\u8BA1\u6570\u6B63\u5E38\u3002",
        heading: "\u7B2C\u4E94\u8282 \u8FC7\u654F\u6027\u7D2B\u765C"
      },
      {
        id: "c11p08",
        title: "\u8FC7\u654F\u6027\u7D2B\u765C\u7684\u6CBB\u7597\u4E0E\u968F\u8BBF",
        summary: "\u6CBB\u7597\u5305\u62EC\u53BB\u9664\u8BF1\u56E0\u3001\u5BF9\u75C7\u5904\u7406\u548C\u6297\u51DD\uFF1B\u4E25\u91CD\u8179\u75DB\u6216\u6D88\u5316\u9053\u51FA\u8840\u3001\u4E25\u91CD\u80BE\u810F\u75C5\u53D8\u7B49\u53EF\u77ED\u671F\u7528\u7CD6\u76AE\u8D28\u6FC0\u7D20\u3002\u8179\u75DB\u5267\u70C8\u8005\u9700\u8B66\u60D5\u80A0\u5957\u53E0\u7B49\u5916\u79D1\u6025\u8179\u75C7\uFF1B\u80BE\u635F\u5BB3\u51B3\u5B9A\u9884\u540E\uFF0C\u5C3F\u5E38\u89C4\u81F3\u5C11\u968F\u8BBF6\u4E2A\u6708\u3002",
        heading: "\u7B2C\u4E94\u8282 \u8FC7\u654F\u6027\u7D2B\u765C"
      },
      {
        id: "c11p09",
        title: "\u5DDD\u5D0E\u75C5\u7684\u8BCA\u65AD\u6807\u51C6",
        summary: "\u53D1\u70ED\u6301\u7EED\u22655\u5929\uFF0C\u5E76\u5177\u5907\u4EE5\u4E0B5\u9879\u4E2D\u81F3\u5C114\u9879\uFF1A\u53CC\u4FA7\u7403\u7ED3\u819C\u5145\u8840\u3001\u53E3\u5507\u76B2\u88C2\u6216\u6768\u6885\u820C\u3001\u591A\u5F62\u6027\u76AE\u75B9\u3001\u624B\u8DB3\u786C\u80BF\u6216\u6307\u7AEF\u819C\u72B6\u8131\u76AE\u3001\u9888\u90E8\u6DCB\u5DF4\u7ED3\u80BF\u5927\u3002\u4E0D\u5B8C\u5168\u5DDD\u5D0E\u75C5\u53EF\u4EC5\u6EE1\u8DB32\uFF5E3\u9879\uFF0C\u9700\u7ED3\u5408\u708E\u75C7\u6307\u6807\u548C\u51A0\u8109\u8D85\u58F0\u3002",
        heading: "\u7B2C\u516D\u8282\u5DDD\u5D0E\u75C5"
      },
      {
        id: "c11p10",
        title: "\u5DDD\u5D0E\u75C5\u7684\u6807\u51C6\u6CBB\u7597",
        summary: "\u53D1\u75C5\u65E9\u671F\uFF08\u75C5\u7A0B10\u5929\u5185\uFF0C\u5C24\u51765\uFF5E7\u5929\uFF09\u9759\u8109\u6CE8\u5C04\u4E19\u79CD\u7403\u86CB\u767D2 g/kg\uFF0C\u4E8E8\uFF5E12\u5C0F\u65F6\u7F13\u6162\u8F93\u5165\uFF0C\u540C\u65F6\u53E3\u670D\u963F\u53F8\u5339\u679730\uFF5E50 mg/(kg\xB7d)\uFF1B\u70ED\u9000\u540E\u9010\u6E10\u51CF\u91CF\uFF0C\u7EF4\u63016\uFF5E8\u5468\uFF0C\u6709\u51A0\u8109\u75C5\u53D8\u8005\u5EF6\u957F\u81F3\u51A0\u8109\u6062\u590D\u3002",
        heading: "\u7B2C\u516D\u8282\u5DDD\u5D0E\u75C5"
      },
      {
        id: "c11p11",
        title: "IVIG\u65E0\u53CD\u5E94\u6027\u5DDD\u5D0E\u75C5",
        summary: "IVIG 2 g/kg\u6CBB\u7597\u540E48\u5C0F\u65F6\u4ECD\u53D1\u70ED>38\u2103\uFF0C\u62162\uFF5E7\u5929\u540E\u518D\u6B21\u53D1\u70ED\u5E76\u51FA\u73B0\u81F3\u5C111\u9879\u5DDD\u5D0E\u75C5\u4E3B\u8981\u8868\u73B0\uFF0C\u6392\u9664\u611F\u67D3\u540E\u8003\u8651IVIG\u65E0\u53CD\u5E94\u3002\u5E94\u5C3D\u65E9\u518D\u6B21IVIG\uFF0C\u4E24\u5242\u65E0\u6548\u53EF\u8003\u8651\u7CD6\u76AE\u8D28\u6FC0\u7D20\uFF0C\u5E76\u52A0\u5F3A\u6297\u51DD\u3002",
        heading: "\u7B2C\u516D\u8282\u5DDD\u5D0E\u75C5"
      }
    ]
  },
  {
    id: "sys12",
    chapter: 12,
    name: "\u5185\u5206\u6CCC\u53CA\u9057\u4F20\u4EE3\u8C22\u75C5",
    file: "\u89C4\u57F9-\u7B2C12\u7AE0-\u5185\u5206\u6CCC\u53CA\u9057\u4F20\u4EE3\u8C22\u75C5.md",
    points: [
      {
        id: "c12p01",
        title: "\u513F\u7AE5\u7CD6\u5C3F\u75C5\u7684\u7279\u70B9\u4E0E\u8BCA\u65AD",
        summary: "\u513F\u7AE5\u7CD6\u5C3F\u75C5\u7EDD\u5927\u591A\u6570\u4E3A1\u578B\uFF0C\u8D77\u75C5\u8F83\u6025\uFF0C\u5178\u578B\u8868\u73B0\u4E3A\u201C\u4E09\u591A\u4E00\u5C11\u201D\uFF1B\u7EA640%\u4EE5\u916E\u75C7\u9178\u4E2D\u6BD2\u5C31\u8BCA\u3002\u7A7A\u8179\u8840\u7CD6\u22657.0 mmol/L\uFF0C\u6216OGTT/\u968F\u673A\u8840\u7CD6\u226511.1 mmol/L\u4F34\u75C7\u72B6\u5373\u53EF\u8BCA\u65AD\u3002",
        heading: "\u7B2C\u4E8C\u8282 \u513F\u7AE5\u7CD6\u5C3F\u75C5"
      },
      {
        id: "c12p02",
        title: "1\u578B\u7CD6\u5C3F\u75C5\u7684\u7EFC\u5408\u7BA1\u7406",
        summary: "\u4EE5\u80F0\u5C9B\u7D20\u6CBB\u7597\u4E3A\u6838\u5FC3\uFF0C\u7ED3\u5408\u996E\u98DF\u7BA1\u7406\u3001\u8FD0\u52A8\u3001\u8840\u7CD6\u76D1\u6D4B\u548C\u7CD6\u5C3F\u75C5\u6559\u80B2\uFF0C\u9700\u7EC8\u8EAB\u6CBB\u7597\uFF1B\u5B9A\u671F\u968F\u8BBF\uFF0C\u53CA\u65F6\u53D1\u73B0\u4F4E\u8840\u7CD6\u548C\u6162\u6027\u5E76\u53D1\u75C7\u3002",
        heading: "\u7B2C\u4E8C\u8282 \u513F\u7AE5\u7CD6\u5C3F\u75C5"
      },
      {
        id: "c12p03",
        title: "\u7CD6\u5C3F\u75C5\u660F\u8FF7\u7684\u56DB\u79CD\u7C7B\u578B",
        summary: "\u5305\u62EC\u7CD6\u5C3F\u75C5\u916E\u75C7\u9178\u4E2D\u6BD2\uFF08DKA\uFF09\u3001\u9AD8\u6E17\u6027\u975E\u916E\u75C7\u660F\u8FF7\u3001\u4E73\u9178\u6027\u9178\u4E2D\u6BD2\u660F\u8FF7\u548C\u4F4E\u8840\u7CD6\u660F\u8FF7\u3002\u4F4E\u8840\u7CD6\u5BF9\u513F\u7AE5\u8111\u53D1\u80B2\u635F\u5BB3\u5927\uFF0C\u6CBB\u7597\u4E2D\u9700\u52E4\u6D4B\u8840\u7CD6\u3001\u79EF\u6781\u9884\u9632\u3002",
        heading: "\u7B2C\u4E09\u8282\u7CD6\u5C3F\u75C5\u660F\u8FF7"
      },
      {
        id: "c12p04",
        title: "DKA\u7684\u8BCA\u65AD\u4E0E\u6CBB\u7597\u539F\u5219",
        summary: "DKA\u662F\u513F\u7AE5\u7CD6\u5C3F\u75C5\u6700\u5E38\u89C1\u7684\u4EE3\u8C22\u6025\u75C7\uFF0C\u8868\u73B0\u4E3A\u9AD8\u8840\u7CD6\u3001\u5C3F\u916E\u6216\u8840\u916E\u9633\u6027\u53CA\u4EE3\u8C22\u6027\u9178\u4E2D\u6BD2\uFF1B\u91CD\u5EA6DKA\u8840\u7CD6>11.1 mmol/L\u3001pH<7.1\u3001HCO\u2083\u207B<15 mmol/L\u3002\u6CBB\u7597\u5173\u952E\u662F\u5145\u5206\u8865\u6DB2\u3001\u5C0F\u5242\u91CF\u80F0\u5C9B\u7D20\u3001\u7EA0\u6B63\u7535\u89E3\u8D28\u548C\u6297\u611F\u67D3\u3002",
        heading: "\u7B2C\u4E09\u8282\u7CD6\u5C3F\u75C5\u660F\u8FF7"
      },
      {
        id: "c12p05",
        title: "DKA\u7684\u6DB2\u4F53\u4E0E\u80F0\u5C9B\u7D20\u6CBB\u7597",
        summary: "DKA\u8865\u6DB2\u91CF=\u7EF4\u6301\u91CF+\u7D2F\u79EF\u635F\u5931\u91CF\uFF08\u8131\u6C34\u7A0B\u5EA6\u6309\u4E0D\u8D85\u8FC710%\u8BA1\u7B97\uFF09\uFF1B\u8865\u6DB2\u5F00\u59CB\u540E1\uFF5E2\u5C0F\u65F6\u4E88\u5C0F\u5242\u91CF\u80F0\u5C9B\u7D200.1 U/(kg\xB7h)\u6301\u7EED\u9759\u6EF4\uFF0C\u5E76\u76D1\u6D4B\u8840\u7CD6\u3001\u7535\u89E3\u8D28\u548C\u8840\u6C14\uFF0C\u8B66\u60D5\u8111\u6C34\u80BF\u3002",
        heading: "\u7B2C\u4E09\u8282\u7CD6\u5C3F\u75C5\u660F\u8FF7"
      },
      {
        id: "c12p06",
        title: "\u5148\u5929\u6027\u7532\u51CF\u7684\u75C5\u56E0\u4E0E\u7B5B\u67E5",
        summary: "\u6563\u53D1\u6027\u4E3B\u8981\u56E0\u7532\u72B6\u817A\u4E0D\u53D1\u80B2\u3001\u53D1\u80B2\u4E0D\u5168\u6216\u5F02\u4F4D\uFF1B\u5730\u65B9\u6027\u56E0\u5B55\u671F\u7F3A\u7898\u3002\u65E9\u671F\u884C\u65B0\u751F\u513F\u7B5B\u67E5\uFF0C\u68C0\u6D4B\u8840\u6E05T\u2083\u3001T\u2084\u3001TSH\uFF0C\u786E\u8BCA\u540E\u5C3D\u65E9\u4E88L-\u7532\u72B6\u817A\u7D20\u66FF\u4EE3\u6CBB\u7597\uFF0C\u901A\u5E38\u9700\u7EC8\u8EAB\u670D\u7528\u3002",
        heading: "\u7B2C\u56DB\u8282 \u5148\u5929\u6027\u7532\u72B6\u817A\u529F\u80FD\u51CF\u9000\u75C7"
      },
      {
        id: "c12p07",
        title: "\u5148\u5929\u6027\u7532\u51CF\u7684\u66FF\u4EE3\u6CBB\u7597\u4E0E\u968F\u8BBF",
        summary: "L-\u7532\u72B6\u817A\u7D20\u4ECE\u5C0F\u5242\u91CF\u5F00\u59CB\uFF1A\u5A74\u513F\u7EA68\uFF5E14 \u03BCg/(kg\xB7d)\uFF0C\u513F\u7AE5\u7EA64 \u03BCg/(kg\xB7d)\uFF0C\u6BCF1\uFF5E2\u5468\u589E\u52A0\u5242\u91CF\uFF0C\u76F4\u81F3TSH\u3001T\u2084\u6B63\u5E38\u4E14\u75C7\u72B6\u6539\u5584\u3002\u5F00\u59CB\u6BCF2\u5468\u968F\u8BBF\uFF0C\u7A33\u5B9A\u540E\u6BCF3\u4E2A\u6708\u590D\u67E5\u5E76\u8C03\u6574\u3002",
        heading: "\u7B2C\u56DB\u8282 \u5148\u5929\u6027\u7532\u72B6\u817A\u529F\u80FD\u51CF\u9000\u75C7"
      },
      {
        id: "c12p08",
        title: "\u5148\u5929\u6027\u7532\u51CF\u7684\u4E34\u5E8A\u7EBF\u7D22",
        summary: "\u751F\u957F\u843D\u540E\u540C\u65F6\u4F34\u667A\u529B\u843D\u540E\u3001\u7279\u6B8A\u9762\u5BB9\uFF08\u5982\u773C\u8DDD\u5BBD\u3001\u9F3B\u6881\u4F4E\u5E73\u3001\u820C\u5927\u5BBD\u539A\uFF09\u3001\u5582\u517B\u56F0\u96BE\u3001\u8179\u80C0\u4FBF\u79D8\u3001\u5C11\u54ED\u5C11\u52A8\uFF0C\u5E94\u4F18\u5148\u8003\u8651\u5148\u5929\u6027\u7532\u51CF\u3002",
        heading: "\u7B2C\u56DB\u8282 \u5148\u5929\u6027\u7532\u72B6\u817A\u529F\u80FD\u51CF\u9000\u75C7"
      },
      {
        id: "c12p09",
        title: "\u5510\u6C0F\u7EFC\u5408\u5F81\u7684\u4E34\u5E8A\u7279\u5F81",
        summary: "21\u4E09\u4F53\u7EFC\u5408\u5F81\uFF0C\u4EE5\u667A\u80FD\u843D\u540E\u3001\u751F\u957F\u8FDF\u7F13\u3001\u7279\u6B8A\u9762\u5BB9\uFF08\u773C\u8DDD\u5BBD\u3001\u53CC\u773C\u5916\u7726\u4E0A\u659C\u3001\u4F38\u820C\uFF09\u3001\u901A\u8D2F\u638C\u3001\u808C\u5F20\u529B\u4F4E\u4E0B\u4E3A\u7279\u5F81\uFF1B\u7EA650%\u5408\u5E76\u5148\u5929\u6027\u5FC3\u810F\u75C5\u3002\u7591\u4F3C\u8005\u884C\u67D3\u8272\u4F53\u6838\u578B\u5206\u6790\u786E\u8BCA\u3002",
        heading: "\u7B2C\u4E94\u8282 \u5510\u6C0F\u7EFC\u5408\u5F81"
      },
      {
        id: "c12p10",
        title: "\u5510\u6C0F\u7EFC\u5408\u5F81\u7684\u6838\u578B\u4E0E\u9057\u4F20\u54A8\u8BE2",
        summary: "\u6807\u51C6\u578B\u536095%\uFF0C\u6838\u578B\u4E3A47,XX\uFF08\u6216XY\uFF09,+21\uFF1B\u53E6\u6709\u6613\u4F4D\u578B\u548C\u5D4C\u5408\u578B\u3002\u6807\u51C6\u578B\u518D\u53D1\u98CE\u9669\u7EA61%\uFF0C\u968F\u5B55\u6BCD\u5E74\u9F84\u589E\u52A0\u800C\u5347\u9AD8\uFF1B\u9AD8\u5371\u5B55\u5987\u53EF\u901A\u8FC7\u7ED2\u6BDB\u6216\u7F8A\u6C34\u7EC6\u80DE\u67D3\u8272\u4F53\u68C0\u67E5\u4EA7\u524D\u8BCA\u65AD\u3002",
        heading: "\u7B2C\u4E94\u8282 \u5510\u6C0F\u7EFC\u5408\u5F81"
      }
    ]
  },
  {
    id: "sys13",
    chapter: 13,
    name: "\u513F\u79D1\u57FA\u672C\u64CD\u4F5C\u6280\u80FD",
    file: "\u89C4\u57F9-\u7B2C13\u7AE0-\u513F\u79D1\u57FA\u672C\u64CD\u4F5C\u6280\u80FD.md",
    points: [
      {
        id: "c13p01",
        title: "\u513F\u79D1\u75C5\u53F2\u91C7\u96C6\u8981\u70B9",
        summary: "\u4E3B\u8BC9\u4E3A\u4E3B\u8981\u75C7\u72B6\u53CA\u6301\u7EED\u65F6\u95F4\uFF0C\u4E00\u822C\u4E0D\u8D85\u8FC720\u5B57\uFF1B\u73B0\u75C5\u53F2\u8981\u7A81\u51FA\u9633\u6027\u75C7\u72B6\u548C\u6709\u9274\u522B\u610F\u4E49\u7684\u9634\u6027\u75C7\u72B6\u3002\u51FA\u751F\u53F2\u91CD\u70B9\u8BB0\u5F55\u80CE\u6B21\u3001\u80CE\u9F84\u3001\u5206\u5A29\u65B9\u5F0F\u3001\u7A92\u606F\u3001Apgar\u8BC4\u5206\u548C\u51FA\u751F\u4F53\u91CD\u3002",
        heading: "\u7B2C\u4E00\u8282"
      },
      {
        id: "c13p02",
        title: "\u513F\u79D1\u4F53\u683C\u68C0\u67E5\u7684\u987A\u5E8F\u4E0E\u6280\u5DE7",
        summary: "\u5148\u4E0E\u60A3\u513F\u5EFA\u7ACB\u4FE1\u4EFB\u3001\u6CE8\u610F\u4FDD\u6696\uFF1B\u68C0\u67E5\u987A\u5E8F\u53EF\u6309\u5E74\u9F84\u8C03\u6574\uFF0C\u5A74\u513F\u53EF\u5148\u67E5\u5FC3\u80BA\u8179\u7B49\u6613\u63A5\u53D7\u90E8\u4F4D\uFF0C\u54BD\u90E8\u7B49\u4E0D\u5408\u4F5C\u68C0\u67E5\u653E\u6700\u540E\uFF0C\u75BC\u75DB\u90E8\u4F4D\u4E5F\u653E\u5728\u6700\u540E\u68C0\u67E5\u3002",
        heading: "\u7B2C\u4E8C\u8282 \u513F\u79D1\u4F53\u683C\u68C0\u67E5"
      },
      {
        id: "c13p03",
        title: "\u4F53\u91CD\u6D4B\u91CF\u8981\u70B9",
        summary: "\u4F53\u91CD\u662F\u53CD\u6620\u8425\u517B\u72B6\u51B5\u7684\u7075\u654F\u6307\u6807\u3002\u5E94\u5728\u8FDB\u98DF\u524D\u3001\u6392\u5C3F\u540E\uFF0C\u8131\u53BB\u8863\u5E3D\u978B\u889C\u53EA\u7A7F\u5355\u8863\u88E4\u6D4B\u91CF\uFF1B\u751F\u540E\u751F\u7406\u6027\u4F53\u91CD\u4E0B\u964D\u7EA67\uFF5E10\u5929\u6062\u590D\uFF0C1\u5C81\u65F6\u4F53\u91CD\u7EA6\u4E3A\u51FA\u751F\u65F6\u76843\u500D\u3002",
        heading: "\u7B2C\u4E09\u8282 \u5E38\u7528\u4F53\u683C\u6307\u6807\u7688\u6D4B\u91CF"
      },
      {
        id: "c13p04",
        title: "\u8EAB\u957F\u4E0E\u8EAB\u9AD8\u6D4B\u91CF\u8981\u70B9",
        summary: "3\u5C81\u4EE5\u4E0B\u4EF0\u5367\u91CF\u5E8A\u6D4B\u8EAB\u957F\uFF1A\u5934\u4F4D\u4F7F\u773C\u7736\u4E0B\u7F18\u4E0E\u5916\u8033\u9053\u4E0A\u7F18\u5904\u4E8E\u540C\u4E00\u6C34\u5E73\uFF0C\u53CC\u819D\u4F38\u76F4\u3001\u8DB3\u5E95\u8D34\u7D27\u8DB3\u677F\uFF1B3\u5C81\u4EE5\u4E0A\u7ACB\u4F4D\u6D4B\u8EAB\u9AD8\u3002",
        heading: "\u7B2C\u4E09\u8282 \u5E38\u7528\u4F53\u683C\u6307\u6807\u7688\u6D4B\u91CF"
      },
      {
        id: "c13p05",
        title: "\u5934\u56F4\u3001\u80F8\u56F4\u7684\u6D4B\u91CF\u4E0E\u610F\u4E49",
        summary: "\u5934\u56F4\u7ECF\u7709\u5F13\u4E0A\u7F18\u3001\u6795\u9AA8\u7C97\u9686\u6700\u9AD8\u5904\u7ED5\u5934\u4E00\u5468\uFF1B\u65B0\u751F\u513F\u5E73\u574734 cm\uFF0C1\u5C81\u7EA646 cm\u3002\u80F8\u56F4\u65B0\u751F\u513F\u6BD4\u5934\u56F4\u5C0F1\uFF5E2 cm\uFF0C\u7EA61\u5C81\u65F6\u4E8C\u8005\u76F8\u7B49\uFF08\u5934\u80F8\u56F4\u4EA4\u53C9\uFF09\u3002",
        heading: "\u7B2C\u4E09\u8282 \u5E38\u7528\u4F53\u683C\u6307\u6807\u7688\u6D4B\u91CF"
      },
      {
        id: "c13p06",
        title: "\u8170\u690E\u7A7F\u523A\u7684\u90E8\u4F4D\u4E0E\u6CE8\u610F\u4E8B\u9879",
        summary: "\u5E38\u53D6\u7B2C3\uFF5E4\u6216\u7B2C4\uFF5E5\u8170\u690E\u95F4\u9699\uFF0C\u4FA7\u5367\u5C48\u9888\u62B1\u819D\u4F7F\u80CC\u90E8\u4E0E\u53F0\u9762\u5782\u76F4\uFF1B\u9885\u5185\u538B\u660E\u663E\u589E\u9AD8\u6216\u9AD8\u5EA6\u6000\u7591\u9885\u5185\u5360\u4F4D\u8005\u7981\u5FCC\u3002\u672F\u540E\u53BB\u6795\u5E73\u5367\u3001\u7981\u98DF\u6C344\u5C0F\u65F6\u3002",
        heading: "\u7B2C\u5341\u4E00\u8282 \u8170\u690E\u7A7F\u523A\u672F"
      },
      {
        id: "c13p07",
        title: "\u80F8\u8154\u7A7F\u523A\u7684\u8FDB\u9488\u4F4D\u7F6E\u4E0E\u5E76\u53D1\u75C7",
        summary: "\u7A7F\u523A\u70B9\u9009\u53E9\u8BCA\u6D4A\u97F3\u5904\u6216\u8D85\u58F0\u5B9A\u4F4D\u5904\uFF0C\u6CBF\u4E0B\u4E00\u808B\u9AA8\u4E0A\u7F18\u7F13\u6162\u8FDB\u9488\u4EE5\u907F\u514D\u635F\u4F24\u808B\u95F4\u8840\u7BA1\u795E\u7ECF\uFF1B\u62BD\u6DB2\u4E0D\u5B9C\u8FC7\u5FEB\u8FC7\u591A\u3002\u5E76\u53D1\u75C7\u5305\u62EC\u6C14\u80F8\u3001\u8840\u80F8\u3001\u590D\u5F20\u6027\u80BA\u6C34\u80BF\u53CA\u809D\u813E\u635F\u4F24\u3002",
        heading: "\u7B2C\u4E5D\u8282\u80F8\u8154\u7A7F\u523A\u672F"
      },
      {
        id: "c13p08",
        title: "\u9AA8\u9AD3\u7A7F\u523A\u7684\u90E8\u4F4D\u4E0E\u53D6\u6750",
        summary: "\u53EF\u9009\u9AC2\u540E\u4E0A\u68D8\u3001\u9AC2\u524D\u4E0A\u68D8\u3001\u68D8\u7A81\u6216\u80F8\u9AA8\uFF1B\u62BD\u5438\u9AA8\u9AD3\u6DB20.2\uFF5E0.3 ml\u5373\u53EF\uFF0C\u8FC7\u591A\u4F1A\u88AB\u7A00\u91CA\uFF0C\u9700\u5236\u6D82\u72475\u5F20\u4EE5\u4E0A\u30022\u5C81\u4EE5\u4E0B\u6216\u4E0D\u5408\u4F5C\u8005\u614E\u7528\u80F8\u9AA8\u7A7F\u523A\u3002",
        heading: "\u7B2C\u5341\u8282 \u5C0F\u513F\u60C5\u9AD3\u7A7F\u523A\u672F\u4E0E\u60C5\u9AD3\u6D3B\u68C0\u672F"
      },
      {
        id: "c13p09",
        title: "\u513F\u7AE5\u5FC3\u80BA\u590D\u82CF\u64CD\u4F5C\u8981\u70B9",
        summary: "\u89E6\u6478\u8109\u640F5\uFF5E10\u79D2\uFF0C10\u79D2\u5185\u672A\u89E6\u53CA\u6216\u8109\u640F<60\u6B21/\u5206\u7ACB\u5373\u6309\u538B\u3002\u6309\u538B\u9891\u7387\u2265100\u6B21/\u5206\uFF0C\u6DF1\u5EA6\u4E3A\u80F8\u5ED3\u524D\u540E\u5F841/3\uFF5E1/2\uFF1B\u5355\u4EBA30:2\u3001\u53CC\u4EBA15:2\u3002\u5A74\u513F\u7528\u53CC\u6307\u6216\u53CC\u624B\u73AF\u62B1\u6CD5\uFF0C\u5E7C\u513F\u5355\u638C\u6CD5\uFF0C8\u5C81\u4EE5\u4E0A\u53CC\u638C\u6CD5\u3002",
        heading: "\u7B2C\u5341\u56DB\u8282"
      },
      {
        id: "c13p10",
        title: "\u9F3B\u80C3\u7BA1\u63D2\u7BA1\u957F\u5EA6\u4E0E\u786E\u8BA4",
        summary: "\u63D2\u5165\u957F\u5EA6\u53EF\u4ECE\u524D\u989D\u53D1\u9645\u81F3\u80F8\u9AA8\u5251\u7A81\uFF08\u6216\u8033\u5782\u2014\u9F3B\u5C16\u2014\u5251\u7A81\uFF09\u6D4B\u91CF\uFF0C\u63D2\u81F3\u54BD\u90E8\u65F6\u5631\u541E\u54BD\u5E76\u987A\u52BF\u63A8\u8FDB\u3002\u786E\u8BA4\u5728\u80C3\u5185\u53EF\u62BD\u5F97\u80C3\u6DB2\u3001\u542C\u6C14\u8FC7\u6C34\u58F0\u6216\u80C3\u7BA1\u672B\u7AEF\u7F6E\u6C34\u4E2D\u65E0\u6C14\u6CE1\uFF1B\u51FA\u73B0\u545B\u54B3\u3001\u53D1\u7EC0\u5E94\u7ACB\u5373\u62D4\u7BA1\u3002",
        heading: "\u7B2C\u4E03\u8282 \u9F3B\u80C3\u7BA1\u63D2\u7BA1\u672F"
      },
      {
        id: "c13p11",
        title: "\u5BFC\u5C3F\u672F\u7684\u65E0\u83CC\u4E0E\u63D2\u7BA1\u6DF1\u5EA6",
        summary: "\u4E25\u683C\u65E0\u83CC\u64CD\u4F5C\uFF1B\u5973\u5B69\u63D2\u5165\u7EA64 cm\u89C1\u5C3F\u540E\u518D\u8FDB1 cm\uFF0C\u7537\u5B69\u63D2\u51656\uFF5E12 cm\u89C1\u5C3F\u540E\u518D\u8FDB2 cm\uFF1B\u7559\u53D6\u57F9\u517B\u6807\u672C\u5E94\u63A5\u4E2D\u6BB5\u5C3F\u3002\u6025\u6027\u5C3F\u9053\u708E\u3001\u9644\u777E\u708E\u548C\u6708\u7ECF\u671F\u7981\u5FCC\u3002",
        heading: "\u7B2C\u516B\u8282\u5BFC\u5C3F\u672F"
      }
    ]
  }
];
function hashString(input) {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}
function mulberry32(seed) {
  let a = seed;
  return () => {
    a |= 0;
    a = a + 1831565813 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function getWeekIndex(iso) {
  const start = weekStart(iso);
  return Math.floor(daysBetween(STUDY_ANCHOR_MONDAY, start) / 7);
}
function getSystemForWeek(iso) {
  const idx = (getWeekIndex(iso) % SYSTEMS.length + SYSTEMS.length) % SYSTEMS.length;
  return SYSTEMS[idx];
}
function selectWeekPoints(system, weekKey) {
  const pool = [...system.points];
  const random = mulberry32(hashString(`${weekKey}::${system.id}`));
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, Math.min(7, pool.length));
}
function getWeekStudyPlan(iso) {
  const start = weekStart(iso);
  const system = getSystemForWeek(start);
  const points = selectWeekPoints(system, start);
  return {
    weekStart: start,
    weekKey: start,
    weekIndex: getWeekIndex(start),
    system,
    points
  };
}

// src/types.ts
var CHECK_LABELS = {
  fitness: "\u5065\u8EAB",
  cantonese: "\u7CA4\u8BED",
  french: "\u6CD5\u8BED",
  study: "\u4E13\u4E1A",
  highlight: "\u4EAE\u70B9"
};
var CHECK_KEYS = ["fitness", "cantonese", "french", "study", "highlight"];

// src/store.ts
var DEFAULT_PROF_DIR = "02\u4E13\u4E1A\u5B66\u4E60/03\u672C\u79D1+\u8003\u7814/02-\u513F\u79D1\u5B66\u89C4\u57F9";
var DEFAULT_SETTINGS = {
  autoOpen: true,
  profDir: DEFAULT_PROF_DIR
};
var SCHEDULE_PRESETS = ["\u767D\u73ED", "\u591C\u73ED", "\u51FA\u591C", "\u4E2D\u73ED", "\u4F11\u606F", "\u65C5\u6E38"];
var MOODS = ["\u5F00\u5FC3", "\u5E73\u9759", "\u5145\u5B9E", "\u671F\u5F85", "\u75B2\u60EB", "\u4F4E\u843D"];
var QUICK_EXERCISES = ["\u8DD1\u6B65 30 \u5206\u949F", "\u529B\u91CF\u8BAD\u7EC3", "\u5FEB\u8D70 40 \u5206\u949F", "\u62C9\u4F38 10 \u5206\u949F", "\u745C\u4F3D", "\u6E38\u6CF3"];
function defaultDay() {
  return {
    schedule: "",
    fitness: { done: false, items: [] },
    cantonese: { done: false, note: "" },
    french: { done: false, note: "" },
    study: { done: false },
    highlight: { done: false, mood: "", text: "" },
    updatedAt: 0
  };
}
function defaultReview() {
  return { summary: "", advice: "", updatedAt: 0 };
}
function defaultData() {
  return {
    version: 1,
    days: {},
    weights: [],
    periods: [],
    weekly: {},
    monthly: {},
    settings: { ...DEFAULT_SETTINGS }
  };
}
function asString(value) {
  return typeof value === "string" ? value : "";
}
function asBool(value) {
  return value === true;
}
function normalizeDay(raw) {
  const base = defaultDay();
  if (!raw || typeof raw !== "object") return base;
  base.schedule = asString(raw.schedule);
  base.updatedAt = typeof raw.updatedAt === "number" ? raw.updatedAt : 0;
  if (raw.fitness && typeof raw.fitness === "object") {
    base.fitness.done = asBool(raw.fitness.done);
    const items = Array.isArray(raw.fitness.items) ? raw.fitness.items : [];
    base.fitness.items = items.filter((item) => item && typeof item === "object" && typeof item.name === "string").map((item, index) => ({
      id: typeof item.id === "string" && item.id ? item.id : `item-${index}-${Date.now()}`,
      name: item.name.trim(),
      done: asBool(item.done)
    })).filter((item) => item.name.length > 0);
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
      text: asString(raw.highlight.text)
    };
  }
  return base;
}
function normalizeReview(raw) {
  if (!raw || typeof raw !== "object") return defaultReview();
  return {
    summary: asString(raw.summary),
    advice: asString(raw.advice),
    updatedAt: typeof raw.updatedAt === "number" ? raw.updatedAt : 0
  };
}
function normalizeData(raw) {
  const data = defaultData();
  if (!raw || typeof raw !== "object") return data;
  if (raw.settings && typeof raw.settings === "object") {
    data.settings = {
      autoOpen: raw.settings.autoOpen !== false,
      profDir: typeof raw.settings.profDir === "string" && raw.settings.profDir.trim() ? raw.settings.profDir.trim() : DEFAULT_PROF_DIR
    };
  }
  if (raw.lastReminder && typeof raw.lastReminder === "string") data.lastReminder = raw.lastReminder;
  if (raw.days && typeof raw.days === "object") {
    for (const [iso, dayRaw] of Object.entries(raw.days)) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(iso)) data.days[iso] = normalizeDay(dayRaw);
    }
  }
  if (Array.isArray(raw.weights)) {
    const seen = /* @__PURE__ */ new Map();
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
        note: asString(p.note)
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
function ensureDay(data, iso) {
  if (!data.days[iso]) data.days[iso] = defaultDay();
  return data.days[iso];
}
function readDay(data, iso) {
  var _a;
  return (_a = data.days[iso]) != null ? _a : defaultDay();
}
function isChecked(day, key) {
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
function setChecked(day, key, value) {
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
function completionCount(day) {
  return CHECK_KEYS.filter((key) => isChecked(day, key)).length;
}
function hasReview(review) {
  return !!review && (review.summary.trim().length > 0 || review.advice.trim().length > 0);
}
function weekReview(data, iso) {
  var _a;
  return (_a = data.weekly[weekStart(iso)]) != null ? _a : defaultReview();
}
function monthReview(data, iso) {
  var _a;
  return (_a = data.monthly[monthKey(iso)]) != null ? _a : defaultReview();
}
function ensureWeekReview(data, iso) {
  const key = weekStart(iso);
  if (!data.weekly[key]) data.weekly[key] = defaultReview();
  return data.weekly[key];
}
function ensureMonthReview(data, iso) {
  const key = monthKey(iso);
  if (!data.monthly[key]) data.monthly[key] = defaultReview();
  return data.monthly[key];
}
function sortedPeriods(periods) {
  return [...periods].sort((a, b) => a.start.localeCompare(b.start));
}
function getOngoingPeriod(periods, today) {
  return sortedPeriods(periods).find((p) => !p.end && p.start <= today);
}
function periodCovers(period, iso, today) {
  if (iso < period.start) return false;
  const effectiveEnd = period.end || today;
  return iso <= effectiveEnd;
}
function findPeriodOn(periods, iso, today) {
  return periods.find((p) => periodCovers(p, iso, today));
}
function periodLength(period, today) {
  const end = period.end || today;
  if (end < period.start) return 0;
  return daysBetween(period.start, end) + 1;
}
function getPeriodStatus(periods, today) {
  const sorted = sortedPeriods(periods);
  const ongoing = getOngoingPeriod(periods, today);
  const pastStarts = sorted.filter((p) => p.start <= today).map((p) => p.start);
  const intervals = [];
  for (let i = 1; i < pastStarts.length; i++) {
    const diff = daysBetween(pastStarts[i - 1], pastStarts[i]);
    if (diff >= 15 && diff <= 90) intervals.push(diff);
  }
  const recent = intervals.slice(-6);
  const averageCycle = recent.length > 0 ? Math.round(recent.reduce((sum, n) => sum + n, 0) / recent.length) : null;
  const latestStart = pastStarts.length ? pastStarts[pastStarts.length - 1] : null;
  let nextDate = null;
  let daysUntilNext = null;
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
    cycleSampleCount: recent.length
  };
}
function periodDaysInRange(data, from, to, today) {
  let count = 0;
  for (const iso of dateRange(from, to)) {
    if (findPeriodOn(data.periods, iso, today)) count++;
  }
  return count;
}
function periodOverlaps(periods, start, end, today) {
  const newEnd = end || "9999-12-31";
  return periods.find((p) => {
    const pEnd = p.end || "9999-12-31";
    return start <= pEnd && newEnd >= p.start;
  });
}
function studyDoneCount(data, plan) {
  let done = 0;
  for (let i = 0; i < plan.points.length; i++) {
    const day = readDay(data, addDays(plan.weekStart, i));
    if (day.study.done) done++;
  }
  return done;
}
function buildPeriodStats(data, kind, anchor, today = todayISO()) {
  var _a;
  let from;
  let to;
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
  const counts = { fitness: 0, cantonese: 0, french: 0, study: 0, highlight: 0 };
  for (const iso of countedDays) {
    const day = readDay(data, iso);
    for (const key of CHECK_KEYS) {
      if (isChecked(day, key)) counts[key]++;
    }
  }
  const totalDone = CHECK_KEYS.reduce((sum, key) => sum + counts[key], 0);
  const weightEntries = data.weights.filter((w) => w.date >= from && w.date <= to).sort((a, b) => a.date.localeCompare(b.date));
  const weightChange = weightEntries.length >= 2 ? Math.round((weightEntries[weightEntries.length - 1].kg - weightEntries[0].kg) * 100) / 100 : null;
  const periodDays = periodDaysInRange(data, from, to, today);
  const scheduleMap = /* @__PURE__ */ new Map();
  for (const iso of countedDays) {
    const s = readDay(data, iso).schedule.trim();
    if (s) scheduleMap.set(s, ((_a = scheduleMap.get(s)) != null ? _a : 0) + 1);
  }
  const scheduleCounts = Array.from(scheduleMap.entries()).sort((a, b) => b[1] - a[1]);
  const systems = [];
  let studyDone = 0;
  let studyPointsTotal = 0;
  if (kind === "week") {
    const plan = getWeekStudyPlan(from);
    systems.push(`\u7B2C${plan.system.chapter}\u7AE0 ${plan.system.name}`);
    studyPointsTotal = plan.points.length;
    studyDone = studyDoneCount(data, plan);
  } else {
    let cursor = weekStart(from);
    const seen = /* @__PURE__ */ new Set();
    while (cursor <= to) {
      const plan = getWeekStudyPlan(cursor);
      const label = `\u7B2C${plan.system.chapter}\u7AE0 ${plan.system.name}`;
      if (!seen.has(plan.system.id)) {
        seen.add(plan.system.id);
        systems.push(label);
      }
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
    rate: Math.round(totalDone / (totalDays * 5) * 100),
    weightEntries,
    weightChange,
    periodDays,
    scheduleCounts,
    studySystems: systems,
    studyDone,
    studyPointsTotal,
    highlightDays: counts.highlight
  };
}
function buildYearOverview(data, anchor, today = todayISO()) {
  const year = Number(anchor.slice(0, 4));
  const first = `${year}-01-01`;
  const last = `${year}-12-31`;
  const months = [];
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
        highlightDays: 0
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
      highlightDays: stats.counts.highlight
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
    rate: totalSlots > 0 ? Math.round(totalDone / totalSlots * 100) : 0,
    weightCount,
    periodDays,
    highlightDays,
    months
  };
}
function countByDayText(count, total, label) {
  return `${label} ${count}/${total} \u5929`;
}
function autoSummaryText(data, kind, anchor, today = todayISO()) {
  var _a, _b;
  const stats = buildPeriodStats(data, kind, anchor, today);
  const rangeLabel = kind === "week" ? `${formatWeekRangeShort(stats.from, stats.to)}\uFF0C\u7EDF\u8BA1\u81F3 ${formatShort(stats.countedTo)}\uFF0C\u5171 ${stats.totalDays} \u5929` : `${formatMonthCN(stats.from)}\uFF0C\u7EDF\u8BA1\u81F3 ${formatShort(stats.countedTo)}\uFF0C\u5171 ${stats.totalDays} \u5929`;
  const lines = [];
  lines.push(`${kind === "week" ? "\u672C\u5468" : "\u672C\u6708"}\uFF08${rangeLabel}\uFF09\uFF1A`);
  lines.push(
    [
      countByDayText(stats.counts.fitness, stats.totalDays, "\u5065\u8EAB"),
      countByDayText(stats.counts.cantonese, stats.totalDays, "\u7CA4\u8BED"),
      countByDayText(stats.counts.french, stats.totalDays, "\u6CD5\u8BED"),
      countByDayText(stats.counts.study, stats.totalDays, "\u4E13\u4E1A\u5B66\u4E60"),
      countByDayText(stats.counts.highlight, stats.totalDays, "\u6BCF\u65E5\u4EAE\u70B9")
    ].join("\u3001") + "\u3002"
  );
  const extra = [];
  if (stats.weightEntries.length > 0) {
    const first = stats.weightEntries[0].kg.toFixed(1);
    const last = stats.weightEntries[stats.weightEntries.length - 1].kg.toFixed(1);
    if (stats.weightEntries.length >= 2) {
      const delta = (_a = stats.weightChange) != null ? _a : 0;
      const sign = delta > 0 ? "+" : "";
      extra.push(`\u4F53\u91CD\u8BB0\u5F55 ${stats.weightEntries.length} \u6B21\uFF08${first} \u2192 ${last} kg\uFF0C${sign}${delta.toFixed(1)} kg\uFF09`);
    } else {
      extra.push(`\u4F53\u91CD\u8BB0\u5F55 1 \u6B21\uFF08${last} kg\uFF09`);
    }
  } else {
    extra.push("\u672C\u5468\u6682\u65E0\u4F53\u91CD\u8BB0\u5F55".replace("\u672C\u5468", kind === "week" ? "\u672C\u5468" : "\u672C\u6708"));
  }
  extra.push(stats.periodDays > 0 ? `\u7ECF\u671F ${stats.periodDays} \u5929` : "\u7ECF\u671F\u672A\u8BB0\u5F55");
  if (stats.scheduleCounts.length > 0) {
    extra.push(
      "\u6392\u73ED\uFF1A" + stats.scheduleCounts.slice(0, 4).map(([name, count]) => `${name} ${count} \u5929`).join("\u3001")
    );
  } else {
    extra.push("\u6392\u73ED\u672A\u586B\u5199");
  }
  lines.push(extra.join("\uFF1B") + "\u3002");
  if (kind === "week") {
    lines.push(`\u672C\u5468\u4E13\u4E1A\u5B66\u4E60\u7CFB\u7EDF\uFF1A${(_b = stats.studySystems[0]) != null ? _b : "\u2014"}\uFF0C\u5DF2\u5B8C\u6210 ${stats.studyDone}/${stats.studyPointsTotal} \u4E2A\u77E5\u8BC6\u70B9\u3002`);
  } else {
    lines.push(
      `\u672C\u6708\u4E13\u4E1A\u5B66\u4E60\u8986\u76D6\uFF1A${stats.studySystems.join("\u3001") || "\u2014"}\uFF1B\u5DF2\u5B8C\u6210 ${stats.studyDone}/${stats.studyPointsTotal} \u4E2A\u77E5\u8BC6\u70B9\u3002`
    );
  }
  return lines.join("\n");
}
function reviewStatusLabel(review, due) {
  if (hasReview(review)) return { text: "\u5DF2\u603B\u7ED3", tone: "done" };
  if (due) return { text: "\u4ECA\u5929\u8BE5\u603B\u7ED3", tone: "due" };
  return { text: "\u5F85\u603B\u7ED3", tone: "todo" };
}
function periodStatusText(status, today) {
  if (status.ongoing) return `\u7ECF\u671F\u4E2D \xB7 \u7B2C ${status.activeDay} \u5929`;
  if (status.nextDate && status.daysUntilNext !== null) {
    if (status.daysUntilNext > 0) return `\u9884\u8BA1 ${formatShort(status.nextDate)} \u6765\u7ECF`;
    if (status.daysUntilNext === 0) return "\u9884\u8BA1\u4ECA\u5929\u6765\u7ECF";
    return `\u9884\u8BA1\u7ECF\u671F\u5DF2\u8FC7 ${Math.abs(status.daysUntilNext)} \u5929`;
  }
  return "\u8BB0\u5F55\u7ECF\u671F";
}

// src/view.ts
var import_obsidian = require("obsidian");

// src/ui.ts
function escapeHtml(input) {
  const s = input === null || input === void 0 ? "" : String(input);
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function truncate(text, max) {
  const clean = (text || "").replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  return clean.slice(0, max).trimEnd() + "\u2026";
}
var ICON_PATHS = {
  pulse: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
  languages: '<path d="m5 8 6 6"/><path d="m4 14 6-6 2-3"/><path d="M2 5h12"/><path d="M7 2h1"/><path d="m22 22-5-10-5 10"/><path d="M14 18h6"/>',
  book: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
  sparkles: '<path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/><path d="M5 3v4"/><path d="M19 17v4"/><path d="M3 5h4"/><path d="M17 19h4"/>',
  heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
  calendar: '<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  clipboard: '<rect width="8" height="4" x="8" y="2" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M9 12h6M9 16h6"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  "chevron-down": '<path d="m6 9 6 6 6-6"/>',
  "chevron-left": '<path d="m15 18-6-6 6-6"/>',
  "chevron-right": '<path d="m9 18 6-6-6-6"/>',
  plus: '<path d="M5 12h14M12 5v14"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
  scale: '<circle cx="12" cy="5" r="3"/><path d="M6.5 8a2 2 0 0 0-1.905 1.46L2.1 18.5A2 2 0 0 0 4 21h16a2 2 0 0 0 1.925-2.54L19.4 9.5A2 2 0 0 0 17.5 8Z"/>',
  trash: '<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
  pen: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
  "arrow-right": '<path d="M5 12h14m-6-6 6 6-6 6"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  refresh: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
  chart: '<path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/>',
  star: '<path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01Z"/>',
  layers: '<path d="m12 2 10 5-10 5L2 7l10-5Z"/><path d="m2 17 10 5 10-5"/><path d="m2 12 10 5 10-5"/>',
  "book-open": '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
  "check-circle": '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>'
};
function icon(name, size = 20, className = "") {
  var _a;
  const paths = (_a = ICON_PATHS[name]) != null ? _a : ICON_PATHS.sparkles;
  return `<svg class="nd-svg ${className}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
}
function autoGrowTextarea(el) {
  el.setCssProps({ "--nd-textarea-height": "auto" });
  const max = 280;
  const height = Math.min(el.scrollHeight, max);
  el.setCssProps({
    "--nd-textarea-height": `${height}px`,
    "--nd-textarea-overflow-y": el.scrollHeight > max ? "auto" : "hidden"
  });
}
function setHtml(el, html) {
  const parsed = new DOMParser().parseFromString(html, "text/html");
  const nodes = Array.from(parsed.body.childNodes).map((node) => document.importNode(node, true));
  el.replaceChildren(...nodes);
}
function clampText(text, max) {
  return text.length > max ? text.slice(0, max) : text;
}

// src/view.ts
var VIEW_TYPE_NICE_DAY = "nice-day-view";
var CHECK_SHORT = {
  fitness: "\u5065",
  cantonese: "\u7CA4",
  french: "\u6CD5",
  study: "\u4E13",
  highlight: "\u4EAE"
};
var NiceDayView = class extends import_obsidian.ItemView {
  constructor(leaf, plugin) {
    super(leaf);
    this.mode = "day";
    this.selectedDate = todayISO();
    this.lastToday = todayISO();
    this.expanded = {
      schedule: false,
      weight: false,
      highlight: false,
      period: false,
      weekReview: false,
      monthReview: false
    };
    this.studyMoreOpen = false;
    this.openPointDates = /* @__PURE__ */ new Set();
    this.resizeObserver = null;
    this.observedChartEl = null;
    this.lastChartWidth = 0;
    this.pendingScrollCard = null;
    this.scrollMemory = null;
    this.plugin = plugin;
    this.navigation = false;
  }
  getViewType() {
    return VIEW_TYPE_NICE_DAY;
  }
  getDisplayText() {
    return "Nice Day";
  }
  getIcon() {
    return "calendar-days";
  }
  async onOpen() {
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
      monthReview: false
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
      }, 6e4)
    );
    this.render();
  }
  async onClose() {
    var _a;
    (_a = this.resizeObserver) == null ? void 0 : _a.disconnect();
    this.resizeObserver = null;
    this.observedChartEl = null;
    this.contentEl.removeClass("nice-day-view");
    this.contentEl.empty();
  }
  onResize() {
    this.redrawChart();
  }
  refresh() {
    this.render(true);
  }
  /* --------------------------------- render -------------------------------- */
  captureOpenPoints() {
    const points = this.contentEl.querySelectorAll(".nd-point");
    if (!points.length) return;
    const current = this.contentEl.querySelector(".nd-point.is-current");
    if (current && current.dataset.date && current.dataset.date !== this.selectedDate) {
      this.openPointDates.clear();
      this.studyMoreOpen = false;
      return;
    }
    const open = /* @__PURE__ */ new Set();
    points.forEach((el) => {
      if (el.hasAttribute("open") && el.dataset.date) open.add(el.dataset.date);
    });
    this.openPointDates = open;
    const more = this.contentEl.querySelector(".nd-study-more");
    this.studyMoreOpen = !!more && more.hasAttribute("open");
  }
  render(preserveScroll = false) {
    this.captureOpenPoints();
    const scrollTop = preserveScroll ? this.contentEl.scrollTop : 0;
    setHtml(this.contentEl, this.buildHtml());
    this.contentEl.scrollTop = scrollTop;
    this.afterRender(preserveScroll);
  }
  afterRender(preserveScroll = false) {
    this.contentEl.querySelectorAll("textarea.nd-autogrow").forEach((el) => {
      autoGrowTextarea(el);
    });
    window.requestAnimationFrame(() => {
      var _a;
      this.redrawChart();
      if (preserveScroll) this.contentEl.scrollTop = (_a = this.scrollMemory) != null ? _a : this.contentEl.scrollTop;
      if (this.pendingScrollCard) {
        const target = this.pendingScrollCard;
        this.pendingScrollCard = null;
        const el = this.contentEl.querySelector(`[data-card="${target}"]`);
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  }
  buildHtml() {
    const today = todayISO();
    this.scrollMemory = this.contentEl.scrollTop;
    let body;
    if (this.mode === "week") body = this.buildWeekView(today);
    else if (this.mode === "month") body = this.buildMonthView(today);
    else if (this.mode === "year") body = this.buildYearView(today);
    else body = this.buildDayView(today);
    return `<div class="nd-shell">${this.buildTopbar()}${body}<footer class="nd-footer">Nice Day \xB7 \u6570\u636E\u4EC5\u4FDD\u5B58\u5728\u672C\u5730</footer></div>`;
  }
  buildTopbar() {
    const tabs = [
      { mode: "day", label: "\u6BCF\u65E5" },
      { mode: "week", label: "\u5468\u89C6\u56FE" },
      { mode: "month", label: "\u6708\u89C6\u56FE" },
      { mode: "year", label: "\u5E74\u89C6\u56FE" }
    ];
    return `<header class="nd-topbar">
      <div class="nd-brand">
        <div class="nd-brand-mark">${icon("sun", 22)}</div>
        <div class="nd-brand-text">
          <div class="nd-brand-name">Nice Day</div>
          <div class="nd-brand-sub">\u628A\u4ECA\u5929\uFF0C\u8FC7\u6210\u597D\u65E5\u5B50</div>
        </div>
      </div>
      <nav class="nd-tabs" aria-label="\u89C6\u56FE\u5207\u6362">
        ${tabs.map(
      (tab) => `<button type="button" class="nd-tab ${this.mode === tab.mode ? "is-active" : ""}" data-action="set-mode" data-mode="${tab.mode}" aria-pressed="${this.mode === tab.mode}">${tab.label}</button>`
    ).join("")}
      </nav>
    </header>`;
  }
  /* --------------------------------- day view ------------------------------- */
  buildDayView(today) {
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
        <div class="nd-section-label"><span>\u66F4\u591A\u8BB0\u5F55</span><i></i></div>
        ${this.buildHighlightCard(day)}
        ${this.buildPeriodCard(iso, today)}
        <div class="nd-section-label"><span>\u590D\u76D8\u4E0E\u603B\u7ED3</span><i></i></div>
        ${this.buildReviewCard("week", iso, today)}
        ${this.buildReviewCard("month", iso, today)}
      </main>
    </div>`;
  }
  buildHero(iso, today) {
    const [year, month, dom] = iso.split("-").map(Number);
    const weekday = WEEKDAYS_LONG[weekdayIndex(iso)];
    const isToday = iso === today;
    const relative = isToday ? "\u4ECA\u5929" : this.relativeLabel(iso, today);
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
            <div class="nd-hero-month">${year}\u5E74${month}\u6708 \xB7 ${weekday}</div>
            <div class="nd-hero-meta">
              <span class="nd-hero-pill ${isToday ? "is-today" : ""}">${escapeHtml(relative)}</span>
              <span class="nd-hero-week">\u672C\u5468\u7B2C ${weekDayNumber} \u5929</span>
              <button type="button" class="nd-schedule-chip ${schedule ? "has-value" : ""} ${open ? "is-open" : ""}" data-action="toggle-panel" data-panel="schedule" aria-expanded="${open}" title="\u70B9\u51FB\u5B89\u6392${isToday ? "\u4ECA\u65E5" : "\u5F53\u65E5"}\u6392\u73ED">
                <span class="nd-schedule-label">\u6392\u73ED</span>
                <span class="nd-schedule-value" data-schedule-label>${schedule ? escapeHtml(schedule) : "\u5B89\u6392"}</span>
                <span class="nd-schedule-chevron">${icon("chevron-down", 13)}</span>
              </button>
            </div>
          </div>
        </div>
        <div class="nd-hero-controls">
          <div class="nd-hero-nav">
            <button type="button" class="nd-hero-iconbtn" data-action="prev-day" aria-label="\u524D\u4E00\u5929" title="\u524D\u4E00\u5929">${icon("chevron-left", 18)}</button>
            <button type="button" class="nd-hero-today" data-action="go-today">\u56DE\u5230\u4ECA\u5929</button>
            <button type="button" class="nd-hero-iconbtn" data-action="next-day" aria-label="\u540E\u4E00\u5929" title="\u540E\u4E00\u5929">${icon("chevron-right", 18)}</button>
          </div>
          <input type="date" class="nd-date-jump" data-field="jump-date" value="${iso}" aria-label="\u9009\u62E9\u65E5\u671F" />
        </div>
      </div>
      <div class="nd-schedule-editor ${open ? "is-open" : ""}">
        <div class="nd-schedule-presets">
          ${SCHEDULE_PRESETS.map(
      (preset) => `<button type="button" class="nd-sched-preset ${schedule === preset ? "is-active" : ""}" data-action="set-schedule" data-value="${escapeHtml(preset)}" title="${schedule === preset ? "\u518D\u6B21\u70B9\u51FB\u53D6\u6D88\u6392\u73ED" : `\u8BBE\u4E3A${preset}`}">${escapeHtml(preset)}</button>`
    ).join("")}
        </div>
      </div>
    </section>`;
  }
  relativeLabel(iso, today) {
    const diff = Math.round(((/* @__PURE__ */ new Date(`${iso}T12:00:00`)).getTime() - (/* @__PURE__ */ new Date(`${today}T12:00:00`)).getTime()) / 864e5);
    if (diff === 1) return "\u660E\u5929";
    if (diff === -1) return "\u6628\u5929";
    if (diff === 2) return "\u540E\u5929";
    if (diff === -2) return "\u524D\u5929";
    if (diff > 2) return `${diff}\u5929\u540E`;
    return `${Math.abs(diff)}\u5929\u524D`;
  }
  buildDueBanner(today) {
    const data = this.plugin.data;
    const weeklyTodo = isSunday(today) && !hasReview(data.weekly[weekStart(today)]);
    const monthlyTodo = isLastDayOfMonth(today) && !hasReview(data.monthly[monthKey(today)]);
    const profSunday = isSunday(today);
    if (!weeklyTodo && !monthlyTodo && !profSunday) return "";
    const buttons = [];
    const parts = [];
    if (weeklyTodo) {
      parts.push("\u4ECA\u5929\u662F\u5468\u65E5\uFF0C\u56DE\u987E\u4E00\u4E0B\u672C\u5468\uFF0C\u7ED9\u4E0B\u5468\u5B9A\u4E2A\u5C0F\u65B9\u5411\u3002");
      buttons.push(
        `<button type="button" class="nd-btn nd-btn-primary nd-btn-sm" data-action="open-review" data-kind="week" data-date="${today}">${icon("clipboard", 14)} \u5199\u5468\u603B\u7ED3</button>`
      );
    }
    if (monthlyTodo) {
      parts.push("\u4ECA\u5929\u662F\u672C\u6708\u6700\u540E\u4E00\u5929\uFF0C\u5199\u4E0B\u8FD9\u4E2A\u6708\u7684\u72B6\u6001\uFF0C\u4E5F\u7ED9\u4E0B\u6708\u7559\u4E00\u70B9\u5EFA\u8BAE\u3002");
      buttons.push(
        `<button type="button" class="nd-btn nd-btn-primary nd-btn-sm" data-action="open-review" data-kind="month" data-date="${today}">${icon("calendar", 14)} \u5199\u6708\u603B\u7ED3</button>`
      );
    }
    if (profSunday) {
      if (!weeklyTodo && !monthlyTodo) parts.push("\u5468\u65E5\u7684\u4E13\u4E1A\u5B66\u4E60\u5DF2\u81EA\u52A8\u6C47\u603B\u4E3A\u300C\u672C\u5468\u4E13\u4E1A\u603B\u7ED3\u300D\uFF0C\u590D\u4E60\u4E00\u4E0B\u8FD9 7 \u4E2A\u77E5\u8BC6\u70B9\u5427\u3002");
      else parts.push("\u672C\u5468\u4E13\u4E1A\u603B\u7ED3\u4E5F\u5DF2\u751F\u6210\uFF0C\u8BB0\u5F97\u590D\u4E60\u3002");
      buttons.push(
        `<button type="button" class="nd-btn nd-btn-soft nd-btn-sm" data-action="open-prof-summary">${icon("book-open", 14)} \u53BB\u590D\u4E60</button>`
      );
    }
    const title = weeklyTodo || monthlyTodo ? "\u4ECA\u5929\u6709\u4E00\u4EFD\u5C0F\u590D\u76D8\u7B49\u4F60" : "\u5468\u65E5 \xB7 \u4E13\u4E1A\u590D\u4E60\u65F6\u95F4";
    return `<div class="nd-due-banner">
      <div class="nd-due-icon">${icon("sun", 20)}</div>
      <div class="nd-due-text">
        <strong>${title}</strong>
        <span>${escapeHtml(parts.join(" "))}</span>
      </div>
      <div class="nd-due-actions">${buttons.join("")}</div>
    </div>`;
  }
  checkButton(key, done) {
    return `<button type="button" class="nd-check" data-action="toggle-check" data-check="${key}" aria-pressed="${done}" aria-label="${done ? "\u53D6\u6D88\u5B8C\u6210" : "\u6807\u8BB0\u5B8C\u6210"}" title="${done ? "\u70B9\u51FB\u53D6\u6D88\u5B8C\u6210" : "\u70B9\u51FB\u5B8C\u6210\u6253\u5361"}">${icon("check", 18)}</button>`;
  }
  buildFitnessCard(day, iso) {
    const done = day.fitness.done;
    const items = day.fitness.items;
    const doneItems = items.filter((item) => item.done).length;
    const weights = [...this.plugin.data.weights].sort((a, b) => a.date.localeCompare(b.date));
    const latest = weights.length ? weights[weights.length - 1] : null;
    const prev = weights.length > 1 ? weights[weights.length - 2] : null;
    const latestDelta = latest && prev ? latest.kg - prev.kg : null;
    const recentWeights = [...weights].reverse().slice(0, 4);
    const weightOpen = !!this.expanded.weight;
    const exerciseList = items.length ? `<div class="nd-exercise-list">
          ${items.map(
      (item, index) => `<div class="nd-exercise-item ${item.done ? "is-done" : ""}" data-exercise-index="${index}">
                <button type="button" class="nd-item-check" data-action="toggle-exercise" data-index="${index}" aria-pressed="${item.done}" aria-label="${item.done ? "\u53D6\u6D88\u5B8C\u6210" : "\u5B8C\u6210\u8BE5\u9879\u76EE"}">${icon("check", 13)}</button>
                <span class="nd-exercise-name">${escapeHtml(item.name)}</span>
                <button type="button" class="nd-iconbtn-ghost" data-action="remove-exercise" data-index="${index}" aria-label="\u5220\u9664\u9879\u76EE" title="\u5220\u9664\u9879\u76EE">${icon("x", 15)}</button>
              </div>`
    ).join("")}
        </div>` : `<div class="nd-empty nd-empty-small">
          <span>\u8FD8\u6CA1\u6709\u8BAD\u7EC3\u9879\u76EE\uFF0C\u53EF\u4EE5\u81EA\u5DF1\u586B\u5199\uFF0C\u4E5F\u53EF\u4EE5\u76F4\u63A5\u70B9\u4E00\u4E2A\uFF1A</span>
          <div class="nd-quick-chips">
            ${QUICK_EXERCISES.map(
      (name) => `<button type="button" class="nd-chip" data-action="quick-exercise" data-name="${escapeHtml(name)}">${escapeHtml(name)}</button>`
    ).join("")}
          </div>
        </div>`;
    const weightSummaryInline = latest ? `<span class="nd-weight-inline">\u6700\u65B0 <strong>${latest.kg.toFixed(1)} kg</strong>${latestDelta !== null ? ` \xB7 \u8F83\u4E0A\u6B21 <span class="${latestDelta > 0 ? "up" : latestDelta < 0 ? "down" : ""}">${latestDelta > 0 ? "+" : ""}${latestDelta.toFixed(1)} kg</span>` : ""}</span>` : `<span class="nd-weight-inline">\u8BB0\u5F55\u4F53\u91CD\uFF0C\u81EA\u52A8\u751F\u6210\u6298\u7EBF\u56FE</span>`;
    return `<section class="nd-card nd-fitness ${done ? "is-done" : ""}" data-card="fitness">
      <header class="nd-card-head">
        <div class="nd-card-title">
          <span class="nd-card-icon">${icon("pulse", 22)}</span>
          <div class="nd-card-heading"><h2>\u5065\u8EAB</h2></div>
        </div>
        <div class="nd-card-tools">
          <span class="nd-card-status">${done ? "\u5DF2\u5B8C\u6210" : "\u672A\u6253\u5361"}</span>
          ${this.checkButton("fitness", done)}
        </div>
      </header>
      <div class="nd-card-body">
        <form class="nd-exercise-form" data-form="add-exercise" autocomplete="off">
          <div class="nd-input-wrap">
            ${icon("plus", 18)}
            <input class="nd-exercise-input" type="text" placeholder="\u6DFB\u52A0\u4ECA\u5929\u7684\u8BAD\u7EC3\u9879\u76EE\uFF0C\u5982\uFF1A\u8DD1\u6B65 30 \u5206\u949F" maxlength="60" />
          </div>
          <button type="submit" class="nd-btn nd-btn-primary">\u6DFB\u52A0</button>
        </form>
        ${exerciseList}
        ${items.length ? `<div class="nd-exercise-foot"><span class="nd-exercise-count">${doneItems}/${items.length} \u9879\u5DF2\u5B8C\u6210</span></div>` : ""}

        <div class="nd-weight-block ${weightOpen ? "is-open" : ""}">
          <button type="button" class="nd-weight-toggle" data-action="toggle-panel" data-panel="weight" aria-expanded="${weightOpen}">
            <span class="nd-weight-toggle-left">
              <span class="nd-mini-icon">${icon("scale", 16)}</span>
              <span class="nd-weight-toggle-title">\u4F53\u91CD\u8BB0\u5F55</span>
              ${weightSummaryInline}
            </span>
            <span class="nd-weight-toggle-right">
              ${weights.length ? `<span class="nd-weight-total">${weights.length} \u6761</span>` : ""}
              <span class="nd-chevron">${icon("chevron-down", 16)}</span>
            </span>
          </button>
          <div class="nd-weight-body">
            <form class="nd-weight-form" data-form="add-weight" autocomplete="off">
              <label class="nd-field nd-field-date">
                <span>\u65E5\u671F</span>
                <input class="nd-weight-date" type="date" value="${iso}" required />
              </label>
              <label class="nd-field nd-field-kg">
                <span>\u4F53\u91CD (kg)</span>
                <input class="nd-weight-kg" type="number" step="0.1" min="20" max="300" inputmode="decimal" placeholder="\u5982 52.3" required />
              </label>
              <button type="submit" class="nd-btn nd-btn-soft">\u8BB0\u5F55</button>
            </form>
            <div class="nd-chart" data-chart></div>
            ${weights.length > 14 ? `<div class="nd-chart-caption">${icon("chart", 13)} \u6298\u7EBF\u56FE\u663E\u793A\u6700\u8FD1 14 \u6761\u8BB0\u5F55\uFF08\u5171 ${weights.length} \u6761\uFF09</div>` : weights.length > 1 ? `<div class="nd-chart-caption">${icon("chart", 13)} \u6700\u8FD1 14 \u6B21\u4F53\u91CD\u53D8\u5316</div>` : ""}
            ${recentWeights.length ? `<div class="nd-weight-history">
                    <div class="nd-weight-history-label">\u6700\u8FD1\u8BB0\u5F55</div>
                    ${recentWeights.map(
      (w) => `<div class="nd-weight-row">
                          <span class="nd-weight-row-date">${formatDot(w.date)}</span>
                          <strong>${w.kg.toFixed(1)} kg</strong>
                          <button type="button" class="nd-iconbtn-ghost" data-action="delete-weight" data-date="${w.date}" aria-label="\u5220\u9664 ${formatDot(w.date)} \u7684\u4F53\u91CD\u8BB0\u5F55" title="\u5220\u9664\u8FD9\u6761\u8BB0\u5F55">${icon("x", 14)}</button>
                        </div>`
    ).join("")}
                  </div>` : ""}
          </div>
        </div>
      </div>
    </section>`;
  }
  buildLanguageCard(kind, day) {
    const isCanto = kind === "cantonese";
    const data = day[kind];
    const title = isCanto ? "\u7CA4\u8BED\u5B66\u4E60" : "\u6CD5\u8BED\u5B66\u4E60";
    const placeholder = isCanto ? "\u4ECA\u5929\u5B66\u4E86\u4EC0\u4E48\uFF1F\u4F8B\u5982\uFF1A\u8DDF\u8BFB 10 \u5206\u949F / \u5B66\u4E86 5 \u4E2A\u65B0\u8BCD / \u770B\u4E86\u4E00\u96C6\u6E2F\u5267\u2026" : "\u4ECA\u5929\u5B66\u4E86\u4EC0\u4E48\uFF1F\u4F8B\u5982\uFF1A\u80CC\u4E86 10 \u4E2A\u5355\u8BCD / \u542C\u529B 15 \u5206\u949F / \u8DDF\u8BFB\u4E00\u53E5\u6CD5\u8BED\u2026";
    return `<section class="nd-card nd-language ${data.done ? "is-done" : ""}" data-card="${kind}">
      <header class="nd-card-head">
        <div class="nd-card-title">
          <span class="nd-card-icon">${icon("languages", 22)}</span>
          <div class="nd-card-heading"><h2>${title}</h2></div>
        </div>
        <div class="nd-card-tools">
          <span class="nd-card-status">${data.done ? "\u5DF2\u5B8C\u6210" : "\u672A\u6253\u5361"}</span>
          ${this.checkButton(kind, data.done)}
        </div>
      </header>
      <div class="nd-card-body">
        <textarea class="nd-textarea nd-autogrow" data-field="${kind}-note" rows="3" placeholder="${escapeHtml(placeholder)}">${escapeHtml(data.note)}</textarea>
      </div>
    </section>`;
  }
  buildStudyCard(day, iso, today) {
    const plan = getWeekStudyPlan(iso);
    const pointIndex = weekdayIndex(iso);
    const doneCount = studyDoneCount(this.plugin.data, plan);
    const isReviewDay = isSunday(iso);
    const system = plan.system;
    const progress = plan.points.length ? Math.round(doneCount / plan.points.length * 100) : 0;
    const pointHtml = (pointIndexValue, isCurrent, forceOpen) => {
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
            <span class="nd-point-title">${escapeHtml(point.title)}</span>
            ${isCurrent ? `<span class="nd-point-badge">${isReviewDay ? "\u4ECA\u65E5\u590D\u4E60" : "\u4ECA\u65E5\u77E5\u8BC6\u70B9"}</span>` : ""}
          </span>
          <span class="nd-point-state">${pointDone ? "\u5DF2\u5B66" : "\u5F85\u5B66"}</span>
          <span class="nd-point-chevron">${icon("chevron-down", 16)}</span>
        </summary>
        <div class="nd-point-body">
          <p>${escapeHtml(point.summary)}</p>
          <div class="nd-point-actions">
            <button type="button" class="nd-link-btn" data-action="open-source" data-file="${escapeHtml(system.file)}" data-heading="${escapeHtml(point.heading)}">${icon("book-open", 15)} \u67E5\u770B\u539F\u6587 <span class="nd-link-arrow">${icon("arrow-right", 13)}</span></button>
            <button type="button" class="nd-point-toggle ${pointDone ? "is-done" : ""}" data-action="toggle-study-day" data-date="${date}">${pointDone ? `${icon("check", 14)} \u5DF2\u5B66\u4E60` : "\u6807\u8BB0\u5DF2\u5B66\u4E60"}</button>
          </div>
        </div>
      </details>`;
    };
    const todayHtml = pointHtml(pointIndex, true, true);
    const otherIndexes = plan.points.map((_, index) => index).filter((index) => index !== pointIndex);
    const otherEntries = otherIndexes.map((index) => ({
      index,
      date: addDays(plan.weekStart, index),
      done: readDay(this.plugin.data, addDays(plan.weekStart, index)).study.done
    }));
    const otherDone = otherEntries.filter((entry) => entry.done).length;
    const reviewBanner = `<div class="nd-study-review-banner">
      <div class="nd-review-badge">${icon("sparkles", 18)}</div>
      <div>
        <strong>${iso === today ? "\u4ECA\u5929\u662F\u5468\u65E5\uFF0C\u672C\u5468\u4E13\u4E1A\u603B\u7ED3\u5DF2\u751F\u6210" : "\u5468\u65E5\u590D\u4E60 \xB7 \u672C\u5468\u4E13\u4E1A\u603B\u7ED3\u5DF2\u751F\u6210"}</strong>
        <p>\u9010\u6761\u590D\u4E60\u300C${escapeHtml(system.name)}\u300D\u7684 7 \u4E2A\u77E5\u8BC6\u70B9\uFF0C\u6CA1\u638C\u63E1\u7684\u518D\u56DE\u539F\u6587\u770B\u4E00\u773C\uFF0C\u7136\u540E\u9010\u9879\u52FE\u9009\u3002</p>
      </div>
    </div>`;
    const pointsArea = isReviewDay ? `<div class="nd-points">${plan.points.map((_, index) => pointHtml(index, index === pointIndex, true)).join("")}</div>` : `${todayHtml}
        <details class="nd-study-more" data-today="${iso}" ${this.studyMoreOpen ? "open" : ""}>
          <summary class="nd-study-more-summary">
            <span class="nd-study-more-title">${icon("layers", 15)}<span>\u672C\u5468\u5176\u4F59 ${otherIndexes.length} \u4E2A\u77E5\u8BC6\u70B9</span></span>
            <span class="nd-study-more-meta">
              <span class="nd-study-more-done">\u5DF2\u5B66 ${otherDone}/${otherIndexes.length}</span>
              <span class="nd-study-more-chevron">${icon("chevron-down", 16)}</span>
            </span>
          </summary>
          <div class="nd-points nd-points-other">${otherIndexes.map((index) => pointHtml(index, false, false)).join("")}</div>
        </details>`;
    return `<section class="nd-card nd-study ${day.study.done ? "is-done" : ""}" data-card="study">
      <header class="nd-card-head">
        <div class="nd-card-title">
          <span class="nd-card-icon">${icon("book-open", 22)}</span>
          <div class="nd-card-heading"><h2>\u4E13\u4E1A\u5B66\u4E60</h2></div>
        </div>
        <div class="nd-card-tools">
          <span class="nd-card-status">${day.study.done ? "\u5DF2\u5B8C\u6210" : "\u672A\u6253\u5361"}</span>
          ${this.checkButton("study", day.study.done)}
        </div>
      </header>
      <div class="nd-card-body">
        <div class="nd-study-top">
          <div class="nd-system-badge">${icon("layers", 15)}<span>\u672C\u5468\u7CFB\u7EDF \xB7 \u7B2C${system.chapter}\u7AE0 ${escapeHtml(system.name)}</span></div>
          <div class="nd-study-progress-wrap">
            <span class="nd-study-progress">\u5DF2\u5B66 ${doneCount}/${plan.points.length}</span>
            <span class="nd-progress-bar"><i style="width:${progress}%"></i></span>
          </div>
        </div>
        <div class="nd-study-sub">
          <span>${isReviewDay ? "\u5468\u65E5\u590D\u4E60 \xB7 \u672C\u5468\u4E13\u4E1A\u603B\u7ED3" : "\u6BCF\u5929\u4E00\u4E2A\u77E5\u8BC6\u70B9 \xB7 \u5468\u65E5\u6C47\u603B\u590D\u4E60"}</span>
          <span class="nd-study-range">${formatWeekRangeShort(plan.weekStart, addDays(plan.weekStart, 6))}</span>
        </div>
        ${isReviewDay ? reviewBanner : ""}
        ${pointsArea}
        <div class="nd-study-foot">${icon("info", 14)} \u6BCF\u5468\u4E00\u6362\u4E00\u4E2A\u7CFB\u7EDF \xB7 \u70B9\u51FB\u300C\u67E5\u770B\u539F\u6587\u300D\u53EF\u8DF3\u8F6C\u5230\u89C4\u57F9\u7B14\u8BB0\u5BF9\u5E94\u7AE0\u8282</div>
      </div>
    </section>`;
  }
  highlightPreview(day) {
    const bits = [day.highlight.mood, truncate(day.highlight.text, 24)].filter(Boolean);
    return bits.length ? bits.join(" \xB7 ") : "\u8BB0\u5F55\u4ECA\u5929\u7684\u5FC3\u60C5\u4E0E\u5C0F\u786E\u5E78";
  }
  buildHighlightCard(day) {
    const open = !!this.expanded.highlight;
    const done = day.highlight.done;
    return `<section class="nd-card nd-collapsible nd-highlight ${done ? "is-done" : ""} ${open ? "is-open" : ""}" data-card="highlight">
      <div class="nd-card-head nd-clickable" data-action="toggle-panel" data-panel="highlight" role="button" tabindex="0" aria-expanded="${open}">
        <div class="nd-card-title">
          <span class="nd-card-icon">${icon("sparkles", 22)}</span>
          <div class="nd-card-heading"><h2>\u6BCF\u65E5\u4EAE\u70B9</h2></div>
        </div>
        <span class="nd-card-preview">${escapeHtml(this.highlightPreview(day))}</span>
        <div class="nd-card-tools">
          <span class="nd-card-status">${done ? "\u5DF2\u5B8C\u6210" : "\u672A\u6253\u5361"}</span>
          ${this.checkButton("highlight", done)}
          <span class="nd-chevron">${icon("chevron-down", 18)}</span>
        </div>
      </div>
      <div class="nd-collapse-body">
        <div class="nd-card-body">
          <div class="nd-mood-row">
            <span class="nd-field-label">\u4ECA\u5929\u7684\u5FC3\u60C5</span>
            <div class="nd-moods">
              ${MOODS.map(
      (mood) => `<button type="button" class="nd-mood ${day.highlight.mood === mood ? "is-active" : ""}" data-action="set-mood" data-mood="${escapeHtml(mood)}">${escapeHtml(mood)}</button>`
    ).join("")}
            </div>
          </div>
          <textarea class="nd-textarea nd-autogrow" data-field="highlight-text" rows="4" placeholder="\u4ECA\u5929\u6709\u4EC0\u4E48\u503C\u5F97\u8BB0\u4F4F\u7684\u5C0F\u4E8B\uFF1F\u5199\u51E0\u53E5\u5FC3\u60C5\u548C\u611F\u53D7\u2026">${escapeHtml(day.highlight.text)}</textarea>
        </div>
      </div>
    </section>`;
  }
  buildPeriodCard(iso, today) {
    const data = this.plugin.data;
    const open = !!this.expanded.period;
    const status = getPeriodStatus(data.periods, today);
    const currentText = status.ongoing ? `\u7ECF\u671F\u4E2D \xB7 \u7B2C ${status.activeDay} \u5929` : data.periods.length ? periodStatusText(status, today) : "\u8FD8\u6CA1\u6709\u8BB0\u5F55";
    const history = [...sortedPeriods(data.periods)].reverse();
    const latest = history[0];
    const rows = history.length ? history.map((p) => {
      let lengthText;
      if (p.end) lengthText = `\u5171 ${periodLength(p, today)} \u5929`;
      else if (p.start <= today) lengthText = `\u7B2C ${Math.max(1, ((/* @__PURE__ */ new Date(`${today}T12:00:00`)).getTime() - (/* @__PURE__ */ new Date(`${p.start}T12:00:00`)).getTime()) / 864e5 + 1)} \u5929 \xB7 \u8FDB\u884C\u4E2D`;
      else lengthText = "\u5F85\u5F00\u59CB";
      return `<div class="nd-period-row">
              <span class="nd-period-dot"></span>
              <div class="nd-period-info">
                <strong>${formatDot(p.start)} \u2013 ${p.end ? formatDot(p.end) : "\u8FDB\u884C\u4E2D"}</strong>
                <span>${lengthText}${p.note ? ` \xB7 ${escapeHtml(p.note)}` : ""}</span>
              </div>
              <button type="button" class="nd-iconbtn-ghost" data-action="delete-period" data-id="${escapeHtml(p.id)}" aria-label="\u5220\u9664\u8FD9\u6761\u7ECF\u671F\u8BB0\u5F55" title="\u5220\u9664\u8FD9\u6761\u8BB0\u5F55">${icon("trash", 15)}</button>
            </div>`;
    }).join("") : `<div class="nd-empty nd-empty-small">\u8FD8\u6CA1\u6709\u7ECF\u671F\u8BB0\u5F55\u3002\u53EF\u4EE5\u5728\u7ECF\u671F\u5F00\u59CB\u65F6\u70B9\u300C\u4ECA\u5929\u5F00\u59CB\u300D\uFF0C\u6216\u624B\u52A8\u6DFB\u52A0\u4E00\u6761\u8FC7\u53BB\u7684\u8BB0\u5F55\u3002</div>`;
    return `<section class="nd-card nd-collapsible nd-period ${open ? "is-open" : ""}" data-card="period">
      <div class="nd-card-head nd-clickable" data-action="toggle-panel" data-panel="period" role="button" tabindex="0" aria-expanded="${open}">
        <div class="nd-card-title">
          <span class="nd-card-icon nd-icon-rose">${icon("heart", 22)}</span>
          <div class="nd-card-heading"><h2>\u7ECF\u671F\u8BB0\u5F55</h2></div>
        </div>
        <span class="nd-card-preview">${escapeHtml(currentText)}</span>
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
                <strong>${status.ongoing ? `\u7ECF\u671F\u4E2D \xB7 \u7B2C ${status.activeDay} \u5929` : "\u5F53\u524D\u4E0D\u5728\u7ECF\u671F"}</strong>
                <p>${status.averageCycle ? `\u5E73\u5747\u5468\u671F\u7EA6 ${status.averageCycle} \u5929 \xB7 \u9884\u8BA1\u4E0B\u6B21 ${status.nextDate ? formatMonthDay(status.nextDate) : "\u2014"}` : "\u8BB0\u5F55 2 \u6B21\u4EE5\u4E0A\uFF0C\u53EF\u4EE5\u4F30\u7B97\u5E73\u5747\u5468\u671F\u548C\u4E0B\u6B21\u65E5\u671F"}</p>
              </div>
            </div>
            <div class="nd-period-actions">
              ${status.ongoing ? `<button type="button" class="nd-btn nd-btn-rose" data-action="end-period">\u4ECA\u5929\u7ED3\u675F</button>` : `<button type="button" class="nd-btn nd-btn-primary" data-action="start-period">\u4ECA\u5929\u5F00\u59CB</button>`}
            </div>
          </div>
          <div class="nd-period-summary">
            <div><span>\u6700\u8FD1\u4E00\u6B21\u5F00\u59CB</span><strong>${latest ? formatMonthDay(latest.start) : "\u2014"}</strong></div>
            <div><span>\u5E73\u5747\u5468\u671F</span><strong>${status.averageCycle ? `${status.averageCycle} \u5929` : "\u2014"}</strong></div>
            <div><span>\u9884\u8BA1\u4E0B\u6B21</span><strong>${status.nextDate ? formatMonthDay(status.nextDate) : "\u2014"}</strong></div>
          </div>
          <div class="nd-period-history">
            <h4>\u7ECF\u671F\u8BB0\u5F55</h4>
            ${rows}
          </div>
          <details class="nd-period-add">
            <summary>${icon("plus", 15)} \u624B\u52A8\u6DFB\u52A0\u4E00\u6761\u8BB0\u5F55</summary>
            <form class="nd-period-form" data-form="add-period" autocomplete="off">
              <label class="nd-field"><span>\u5F00\u59CB\u65E5\u671F</span><input class="nd-period-start" type="date" value="${iso}" required /></label>
              <label class="nd-field"><span>\u7ED3\u675F\u65E5\u671F\uFF08\u53EF\u7559\u7A7A\uFF09</span><input class="nd-period-end" type="date" /></label>
              <label class="nd-field nd-field-grow"><span>\u5907\u6CE8</span><input class="nd-period-note" type="text" maxlength="40" placeholder="\u5982\uFF1A\u91CF\u591A / \u75DB\u7ECF / \u670D\u836F" /></label>
              <button type="submit" class="nd-btn nd-btn-soft">\u4FDD\u5B58</button>
            </form>
          </details>
        </div>
      </div>
    </section>`;
  }
  buildReviewCard(kind, iso, today) {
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
      const pct = stats.totalDays ? Math.round(count / stats.totalDays * 100) : 0;
      return `<div class="nd-stat-tile">
        <div class="nd-stat-top"><span>${CHECK_LABELS[key]}</span><strong>${count}<em>/${stats.totalDays}</em></strong></div>
        <div class="nd-stat-bar"><i style="width:${pct}%"></i></div>
      </div>`;
    }).join("");
    const scheduleLine = stats.scheduleCounts.length ? stats.scheduleCounts.slice(0, 4).map(([name, count]) => `${escapeHtml(name)} ${count} \u5929`).join(" / ") : "\u672A\u586B\u5199";
    const rangeDesc = kind === "week" ? `${formatWeekRange(weekStart(iso), weekEnd(iso))} \xB7 \u672C\u5468\u4E13\u4E1A\u7CFB\u7EDF\uFF1A\u7B2C${plan.system.chapter}\u7AE0 ${escapeHtml(plan.system.name)}` : `${formatMonthCN(iso)} \xB7 \u5171 ${daysInMonth(iso)} \u5929 \xB7 \u8986\u76D6 ${stats.studySystems.length} \u4E2A\u4E13\u4E1A\u7CFB\u7EDF`;
    return `<section class="nd-card nd-collapsible nd-review ${filled ? "is-filled" : ""} ${open ? "is-open" : ""}" data-card="${cardId}">
      <div class="nd-card-head nd-clickable" data-action="toggle-panel" data-panel="${cardId}" role="button" tabindex="0" aria-expanded="${open}">
        <div class="nd-card-title">
          <span class="nd-card-icon">${icon(kind === "week" ? "clipboard" : "calendar", 22)}</span>
          <div class="nd-card-heading"><h2>${kind === "week" ? "\u672C\u5468\u603B\u7ED3" : "\u672C\u6708\u603B\u7ED3"}</h2></div>
        </div>
        <span class="nd-card-preview">${escapeHtml(rangeShort)}</span>
        <div class="nd-card-tools">
          <span class="nd-status-pill tone-${status.tone}">${status.text}</span>
          <span class="nd-chevron">${icon("chevron-down", 18)}</span>
        </div>
      </div>
      <div class="nd-collapse-body">
        <div class="nd-card-body">
          ${due ? `<div class="nd-review-due">${icon("sun", 15)} \u4ECA\u5929\u662F${kind === "week" ? "\u5468\u65E5" : "\u672C\u6708\u6700\u540E\u4E00\u5929"}\uFF0C\u5199\u4E0B\u603B\u7ED3\uFF0C\u518D\u7ED9${kind === "week" ? "\u4E0B\u5468" : "\u4E0B\u6708"}\u4E00\u4E2A\u5C0F\u65B9\u5411\u3002</div>` : ""}
          <div class="nd-review-head">
            <div>
              <h3>${kind === "week" ? "\u672C\u5468\u56DE\u987E" : "\u672C\u6708\u56DE\u987E"}</h3>
              <p>${rangeDesc}</p>
            </div>
            <button type="button" class="nd-btn nd-btn-soft nd-btn-sm" data-action="autofill-review" data-kind="${kind}">${icon("sparkles", 14)} \u751F\u6210\u6570\u636E\u5C0F\u7ED3</button>
          </div>
          <div class="nd-stats-grid">${tiles}</div>
          <div class="nd-stat-summary">
            <span>${icon("heart", 14)} \u7ECF\u671F ${stats.periodDays} \u5929</span>
            <span>${icon("scale", 14)} \u4F53\u91CD ${stats.weightEntries.length ? `${stats.weightEntries.length} \u6B21` : "\u6682\u65E0"}</span>
            <span>${icon("clock", 14)} \u6392\u73ED\uFF1A${scheduleLine}</span>
          </div>
          <div class="nd-review-field">
            <label>${kind === "week" ? "\u6D3B\u52A8\u548C\u72B6\u6001" : "\u672C\u6708\u6D3B\u52A8\u548C\u72B6\u6001"}</label>
            <textarea class="nd-textarea nd-autogrow" data-field="${kind}-summary" rows="4" placeholder="${kind === "week" ? "\u8FD9\u4E00\u5468\u5B8C\u6210\u4E86\u54EA\u4E9B\u4E8B\uFF1F\u8EAB\u4F53\u548C\u7CBE\u795E\u72B6\u6001\u600E\u4E48\u6837\uFF1F\u6709\u4EC0\u4E48\u503C\u5F97\u8BB0\u4F4F\u7684\u77AC\u95F4\uFF1F" : "\u8FD9\u4E2A\u6708\u5B8C\u6210\u4E86\u54EA\u4E9B\u4E8B\uFF1F\u72B6\u6001\u8D77\u4F0F\u5982\u4F55\uFF1F\u6709\u54EA\u4E9B\u503C\u5F97\u8BB0\u4F4F\u7684\u4EAE\u70B9\uFF1F"}">${escapeHtml(review.summary)}</textarea>
          </div>
          <div class="nd-review-field">
            <label>${kind === "week" ? "\u7ED9\u4E0B\u5468\u7684\u5EFA\u8BAE" : "\u7ED9\u4E0B\u6708\u7684\u5EFA\u8BAE"}</label>
            <textarea class="nd-textarea nd-autogrow" data-field="${kind}-advice" rows="3" placeholder="${kind === "week" ? "\u4E0B\u4E00\u5468\u60F3\u4FDD\u6301\u4EC0\u4E48\u3001\u8C03\u6574\u4EC0\u4E48\uFF1F\u5199 1\uFF5E3 \u4EF6\u5177\u4F53\u7684\u5C0F\u4E8B\u3002" : "\u4E0B\u4E2A\u6708\u60F3\u4FDD\u6301\u4EC0\u4E48\u3001\u8C03\u6574\u4EC0\u4E48\uFF1F\u5199 1\uFF5E3 \u4E2A\u5177\u4F53\u7684\u5C0F\u76EE\u6807\u3002"}">${escapeHtml(review.advice)}</textarea>
          </div>
        </div>
      </div>
    </section>`;
  }
  /* -------------------------------- week view ------------------------------- */
  buildWeekView(today) {
    const data = this.plugin.data;
    const start = weekStart(this.selectedDate);
    const end = weekEnd(this.selectedDate);
    const dates = weekDates(this.selectedDate);
    const plan = getWeekStudyPlan(start);
    const stats = buildPeriodStats(data, "week", start, today);
    const review = data.weekly[start];
    const filled = hasReview(review);
    const isCurrentWeek = today >= start && today <= end;
    const dayCards = dates.map((iso, index) => {
      const day = readDay(data, iso);
      const isToday = iso === today;
      const isFuture = iso > today;
      const periodDay = findPeriodOn(data.periods, iso, today) ? Math.round(((/* @__PURE__ */ new Date(`${iso}T12:00:00`)).getTime() - (/* @__PURE__ */ new Date(`${findPeriodOn(data.periods, iso, today).start}T12:00:00`)).getTime()) / 864e5) + 1 : 0;
      const weight = data.weights.find((w) => w.date === iso);
      const fullQuote = day.highlight.text.trim();
      const quote = truncate(fullQuote, 38);
      const schedule = day.schedule.trim();
      const tooltip = [schedule ? `\u6392\u73ED\uFF1A${schedule}` : "\u672A\u6392\u73ED", fullQuote ? `\u4EAE\u70B9\uFF1A${fullQuote}` : ""].filter(Boolean).join(" \xB7 ");
      return `<button type="button" class="nd-week-card ${isToday ? "is-today" : ""} ${isFuture ? "is-future" : ""} ${periodDay > 0 ? "is-period" : ""}" data-action="open-day" data-date="${iso}" title="${escapeHtml(tooltip || "\u70B9\u51FB\u67E5\u770B\u5F53\u5929")}">
          <span class="nd-week-card-head">
            <span class="nd-week-name">${WEEKDAYS_SHORT[index]}</span>
            <span class="nd-week-date">${formatShort(iso)}</span>
            ${isToday ? `<span class="nd-today-badge"><span class="nd-today-full">\u4ECA\u5929</span><span class="nd-today-short">\u4ECA</span></span>` : ""}
          </span>
          <span class="nd-week-schedule ${schedule ? "" : "is-empty"}">${schedule ? escapeHtml(schedule) : `<span class="nd-week-sched-full">\u672A\u6392\u73ED</span><span class="nd-week-sched-short">\u2014</span>`}</span>
          <span class="nd-week-checks">
            ${CHECK_KEYS.map((key) => {
        const done = isChecked(day, key);
        return `<span class="nd-week-check ${done ? "is-done" : ""}" title="${CHECK_LABELS[key]}${done ? "\uFF1A\u5DF2\u5B8C\u6210" : "\uFF1A\u672A\u5B8C\u6210"}"><span class="nd-week-check-dot">${done ? icon("check", 11) : ""}</span><span class="nd-week-check-label">${CHECK_LABELS[key]}</span><span class="nd-week-check-short">${CHECK_SHORT[key]}</span></span>`;
      }).join("")}
          </span>
          ${periodDay > 0 || weight ? `<span class="nd-week-tags">
                  ${periodDay > 0 ? `<span class="nd-week-tag is-period" title="\u7ECF\u671F\u7B2C ${periodDay} \u5929">${icon("heart", 12)}<span class="nd-week-tag-full">\u7ECF\u671F\u7B2C ${periodDay} \u5929</span><span class="nd-week-tag-short">\u7ECF${periodDay}</span></span>` : ""}
                  ${weight ? `<span class="nd-week-tag" title="${weight.kg.toFixed(1)} kg">${icon("scale", 12)}<span class="nd-week-tag-full">${weight.kg.toFixed(1)} kg</span><span class="nd-week-tag-short">${weight.kg.toFixed(1)}</span></span>` : ""}
                </span>` : ""}
          <span class="nd-week-quote">${quote ? `\u201C${escapeHtml(quote)}\u201D` : `<em>\u5199\u4E0B\u4ECA\u65E5\u4EAE\u70B9</em>`}</span>
          <span class="nd-week-more"><span class="nd-week-more-label">\u67E5\u770B\u5F53\u5929</span>${icon("arrow-right", 13)}</span>
        </button>`;
    }).join("");
    const reviewPreview = filled ? `<div class="nd-preview-columns">
          <div><h4>\u6D3B\u52A8\u548C\u72B6\u6001</h4><p>${review.summary.trim() ? escapeHtml(review.summary).replace(/\n/g, "<br>") : "\u2014"}</p></div>
          <div><h4>\u7ED9\u4E0B\u5468\u7684\u5EFA\u8BAE</h4><p>${review.advice.trim() ? escapeHtml(review.advice).replace(/\n/g, "<br>") : "\u2014"}</p></div>
        </div>` : `<div class="nd-empty nd-empty-small">${isSunday(end) ? "\u8FD9\u4E00\u5468\u8FD8\u6CA1\u6709\u5199\u603B\u7ED3\uFF0C\u4ECA\u5929\u662F\u5468\u65E5\uFF0C\u82B1\u51E0\u5206\u949F\u56DE\u987E\u4E00\u4E0B\u5427\u3002" : "\u8FD9\u4E00\u5468\u8FD8\u6CA1\u6709\u5199\u603B\u7ED3\uFF0C\u53EF\u4EE5\u968F\u65F6\u8BB0\u4E0B\u6D3B\u52A8\u548C\u72B6\u6001\u3002"}</div>`;
    return `<div class="nd-week-view">
      <section class="nd-hero nd-hero-range">
        <span class="nd-hero-orb nd-orb-a"></span><span class="nd-hero-orb nd-orb-b"></span>
        <div class="nd-range-main">
          <div class="nd-range-kicker">\u5468\u89C6\u56FE${isCurrentWeek ? " \xB7 \u672C\u5468" : ""}</div>
          <h2 class="nd-range-title">${formatWeekRange(start, end)}</h2>
          <p class="nd-range-sub">\u672C\u5468\u4E13\u4E1A\u7CFB\u7EDF\uFF1A\u7B2C${plan.system.chapter}\u7AE0 ${escapeHtml(plan.system.name)} \xB7 \u5DF2\u5B66 ${stats.studyDone}/${stats.studyPointsTotal}</p>
        </div>
        <div class="nd-range-controls">
          <div class="nd-hero-nav">
            <button type="button" class="nd-hero-iconbtn" data-action="prev-week" aria-label="\u4E0A\u4E00\u5468" title="\u4E0A\u4E00\u5468">${icon("chevron-left", 18)}</button>
            <button type="button" class="nd-hero-today" data-action="go-today">${isCurrentWeek ? "\u56DE\u5230\u4ECA\u5929" : "\u56DE\u5230\u672C\u5468"}</button>
            <button type="button" class="nd-hero-iconbtn" data-action="next-week" aria-label="\u4E0B\u4E00\u5468" title="\u4E0B\u4E00\u5468">${icon("chevron-right", 18)}</button>
          </div>
        </div>
        <div class="nd-range-stats">
          <div><span>\u5B8C\u6210\u6253\u5361</span><strong>${stats.totalDone}<em>/${stats.totalSlots}</em></strong></div>
          <div><span>\u5B8C\u6210\u7387</span><strong>${stats.rate}<em>%</em></strong></div>
          <div><span>\u7ECF\u671F</span><strong>${stats.periodDays}<em> \u5929</em></strong></div>
          <div><span>\u4F53\u91CD\u8BB0\u5F55</span><strong>${stats.weightEntries.length}<em> \u6B21</em></strong></div>
        </div>
      </section>
      <main class="nd-main">
        <div class="nd-week-grid">${dayCards}</div>
        <section class="nd-card nd-week-review-preview ${filled ? "is-filled" : ""}">
          <div class="nd-week-review-head">
            <div>
              <h2>\u672C\u5468\u603B\u7ED3</h2>
              <p>${formatWeekRange(start, end)} \xB7 \u7B2C${plan.system.chapter}\u7AE0 ${escapeHtml(plan.system.name)}</p>
            </div>
            <button type="button" class="nd-btn nd-btn-primary" data-action="edit-review" data-kind="week">${icon("pen", 15)} ${filled ? "\u7F16\u8F91\u5468\u603B\u7ED3" : "\u5199\u672C\u5468\u603B\u7ED3"}</button>
          </div>
          ${reviewPreview}
        </section>
      </main>
    </div>`;
  }
  /* -------------------------------- month view ------------------------------ */
  buildMonthView(today) {
    const data = this.plugin.data;
    const first = monthStart(this.selectedDate);
    const mk = monthKey(this.selectedDate);
    const cells = getMonthGrid(this.selectedDate);
    const totalDays = daysInMonth(this.selectedDate);
    const stats = buildPeriodStats(data, "month", first, today);
    const review = data.monthly[mk];
    const filled = hasReview(review);
    const isCurrentMonth = monthKey(today) === mk;
    const cellsHtml = cells.map((iso) => {
      if (!iso) return `<span class="nd-cal-cell is-empty" aria-hidden="true"></span>`;
      const day = readDay(data, iso);
      const isToday = iso === today;
      const isFuture = iso > today;
      const covering = findPeriodOn(data.periods, iso, today);
      const periodDay = covering ? Math.round(((/* @__PURE__ */ new Date(`${iso}T12:00:00`)).getTime() - (/* @__PURE__ */ new Date(`${covering.start}T12:00:00`)).getTime()) / 864e5) + 1 : 0;
      const isPeriodStart = data.periods.some((p) => p.start === iso);
      const schedule = day.schedule.trim();
      const quote = truncate(day.highlight.text, 12);
      const doneCount = completionCount(day);
      return `<button type="button" class="nd-cal-cell ${isToday ? "is-today" : ""} ${isFuture ? "is-future" : ""} ${periodDay > 0 ? "is-period" : ""} ${isPeriodStart ? "is-period-start" : ""} ${doneCount === 5 ? "is-complete" : ""}" data-action="open-day" data-date="${iso}" aria-label="${formatFullCN(iso)}\uFF0C\u5B8C\u6210 ${doneCount}/5 \u9879">
          <span class="nd-cal-top">
            <span class="nd-cal-num">${Number(iso.slice(8, 10))}</span>
            ${periodDay > 0 ? `<span class="nd-cal-period" title="\u7ECF\u671F\u7B2C ${periodDay} \u5929">${periodDay}</span>` : ""}
          </span>
          <span class="nd-cal-schedule">${schedule ? escapeHtml(truncate(schedule, 6)) : ""}</span>
          <span class="nd-cal-dots">
            ${CHECK_KEYS.map((key) => `<i class="nd-cal-dot ${isChecked(day, key) ? "is-done" : ""}"></i>`).join("")}
          </span>
          <span class="nd-cal-quote">${quote ? escapeHtml(quote) : ""}</span>
        </button>`;
    }).join("");
    const reviewPreview = filled ? `<div class="nd-preview-columns">
          <div><h4>\u6D3B\u52A8\u548C\u72B6\u6001</h4><p>${review.summary.trim() ? escapeHtml(review.summary).replace(/\n/g, "<br>") : "\u2014"}</p></div>
          <div><h4>\u7ED9\u4E0B\u6708\u7684\u5EFA\u8BAE</h4><p>${review.advice.trim() ? escapeHtml(review.advice).replace(/\n/g, "<br>") : "\u2014"}</p></div>
        </div>` : `<div class="nd-empty nd-empty-small">${isLastDayOfMonth(today) && isCurrentMonth ? "\u4ECA\u5929\u662F\u672C\u6708\u6700\u540E\u4E00\u5929\uFF0C\u82B1\u51E0\u5206\u949F\u5199\u4E0B\u8FD9\u4E2A\u6708\u7684\u603B\u7ED3\u5427\u3002" : "\u8FD9\u4E2A\u6708\u8FD8\u6CA1\u6709\u5199\u603B\u7ED3\uFF0C\u70B9\u51FB\u53F3\u4FA7\u6309\u94AE\u968F\u65F6\u8BB0\u5F55\u3002"}</div>`;
    return `<div class="nd-month-view">
      <section class="nd-hero nd-hero-range">
        <span class="nd-hero-orb nd-orb-a"></span><span class="nd-hero-orb nd-orb-b"></span>
        <div class="nd-range-main">
          <div class="nd-range-kicker">\u6708\u89C6\u56FE${isCurrentMonth ? " \xB7 \u672C\u6708" : ""}</div>
          <h2 class="nd-range-title">${formatMonthCN(first)}</h2>
          <p class="nd-range-sub">\u5171 ${totalDays} \u5929 \xB7 \u70B9\u51FB\u4EFB\u610F\u65E5\u671F\u67E5\u770B\u5F53\u5929\u6216\u8865\u6253\u5361</p>
        </div>
        <div class="nd-range-controls">
          <div class="nd-hero-nav">
            <button type="button" class="nd-hero-iconbtn" data-action="prev-month" aria-label="\u4E0A\u4E2A\u6708" title="\u4E0A\u4E2A\u6708">${icon("chevron-left", 18)}</button>
            <button type="button" class="nd-hero-today" data-action="go-today">${isCurrentMonth ? "\u56DE\u5230\u4ECA\u5929" : "\u56DE\u5230\u672C\u6708"}</button>
            <button type="button" class="nd-hero-iconbtn" data-action="next-month" aria-label="\u4E0B\u4E2A\u6708" title="\u4E0B\u4E2A\u6708">${icon("chevron-right", 18)}</button>
          </div>
        </div>
        <div class="nd-range-stats">
          <div><span>\u5B8C\u6210\u6253\u5361</span><strong>${stats.totalDone}<em>/${stats.totalSlots}</em></strong></div>
          <div><span>\u5B8C\u6210\u7387</span><strong>${stats.rate}<em>%</em></strong></div>
          <div><span>\u7ECF\u671F</span><strong>${stats.periodDays}<em> \u5929</em></strong></div>
          <div><span>\u4F53\u91CD\u8BB0\u5F55</span><strong>${stats.weightEntries.length}<em> \u6B21</em></strong></div>
        </div>
      </section>
      <main class="nd-main">
        <section class="nd-calendar-card">
          <div class="nd-cal-weekdays">${WEEKDAYS_SHORT.map((d) => `<span>${d}</span>`).join("")}</div>
          <div class="nd-cal-grid">${cellsHtml}</div>
          <div class="nd-cal-legend">
            <span class="nd-legend-title">5 \u4E2A\u5706\u70B9\u4F9D\u6B21\u4EE3\u8868</span>
            ${CHECK_KEYS.map((key) => `<span class="nd-legend-item"><i class="nd-legend-dot"></i>${CHECK_LABELS[key]}</span>`).join("")}
            <span class="nd-legend-sep"></span>
            <span class="nd-legend-item"><i class="nd-legend-dot is-done"></i>\u5DF2\u5B8C\u6210</span>
            <span class="nd-legend-item"><i class="nd-period-swatch"></i>\u7ECF\u671F</span>
          </div>
        </section>
        <section class="nd-card nd-week-review-preview ${filled ? "is-filled" : ""}">
          <div class="nd-week-review-head">
            <div>
              <h2>\u672C\u6708\u603B\u7ED3</h2>
              <p>${formatMonthCN(first)} \xB7 \u8986\u76D6 ${stats.studySystems.length} \u4E2A\u4E13\u4E1A\u7CFB\u7EDF</p>
            </div>
            <button type="button" class="nd-btn nd-btn-primary" data-action="edit-review" data-kind="month">${icon("pen", 15)} ${filled ? "\u7F16\u8F91\u6708\u603B\u7ED3" : "\u5199\u672C\u6708\u603B\u7ED3"}</button>
          </div>
          ${reviewPreview}
        </section>
      </main>
    </div>`;
  }
  /* ---------------------------------- year view ----------------------------- */
  buildYearView(today) {
    const data = this.plugin.data;
    const year = Number(this.selectedDate.slice(0, 4));
    const overview = buildYearOverview(data, `${year}-01-01`, today);
    const currentYear = Number(today.slice(0, 4));
    const isCurrentYear = year === currentYear;
    const monthCards = overview.months.map((m) => {
      const cells = getMonthGrid(m.from).map((cell) => {
        if (!cell) return `<span class="nd-year-day is-blank" aria-hidden="true"></span>`;
        const day = readDay(data, cell);
        const done = completionCount(day);
        const isToday = cell === today;
        const future = cell > today;
        const covering = findPeriodOn(data.periods, cell, today);
        const pDay = covering ? Math.round(((/* @__PURE__ */ new Date(`${cell}T12:00:00`)).getTime() - (/* @__PURE__ */ new Date(`${covering.start}T12:00:00`)).getTime()) / 864e5) + 1 : 0;
        const heat = future ? 0 : done;
        const label = `${formatMonthDay(cell)} \xB7 ${future ? "\u672A\u5230" : `\u5B8C\u6210 ${done}/5 \u9879`}${pDay > 0 ? ` \xB7 \u7ECF\u671F\u7B2C ${pDay} \u5929` : ""}`;
        return `<button type="button" class="nd-year-day heat-${heat} ${isToday ? "is-today" : ""} ${future ? "is-future" : ""} ${pDay > 0 ? "is-period" : ""}" data-action="open-day" data-date="${cell}" aria-label="${formatFullCN(cell)}\uFF0C${label}" title="${label}">${Number(cell.slice(8, 10))}</button>`;
      }).join("");
      const footItems = [];
      if (!m.isFuture) {
        footItems.push(`<span class="nd-year-rate">\u5B8C\u6210\u7387 ${m.rate}%</span>`);
        if (m.periodDays > 0) footItems.push(`<span class="is-period">${icon("heart", 12)} \u7ECF\u671F ${m.periodDays} \u5929</span>`);
        if (m.weightCount > 0) footItems.push(`<span>${icon("scale", 12)} \u4F53\u91CD ${m.weightCount} \u6B21</span>`);
      }
      return `<section class="nd-year-month ${m.isFuture ? "is-future" : ""} ${m.isCurrent ? "is-current" : ""}" data-month="${m.key}">
          <header class="nd-year-month-head">
            <button type="button" class="nd-year-month-title" data-action="open-month" data-date="${m.from}" title="\u6253\u5F00${m.month}\u6708\u6708\u89C6\u56FE">
              <span class="nd-year-month-num">${m.month}\u6708</span>
            </button>
            <span class="nd-year-month-meta">${m.isFuture ? "\u672A\u5230" : `<em>${m.totalDone}</em>/${m.totalSlots} \u9879`}</span>
            <button type="button" class="nd-year-month-go" data-action="open-month" data-date="${m.from}" aria-label="\u6253\u5F00${m.month}\u6708\u6708\u89C6\u56FE" title="\u67E5\u770B\u6708\u89C6\u56FE">${icon("arrow-right", 14)}</button>
          </header>
          <div class="nd-year-mini-weekdays">${WEEKDAYS_SHORT.map((d) => `<span>${d.slice(1)}</span>`).join("")}</div>
          <div class="nd-year-mini-grid">${cells}</div>
          <div class="nd-year-month-foot">${m.isFuture ? `<span class="nd-year-foot-muted">\u8FD9\u4E2A\u6708\u8FD8\u6CA1\u5230</span>` : footItems.join("")}</div>
        </section>`;
    }).join("");
    const monthCount = overview.months.filter((m) => !m.isFuture).length;
    const subline = overview.totalSlots === 0 ? "\u65B0\u7684\u4E00\u5E74\uFF0C\u6162\u6162\u5F00\u59CB\u8BB0\u5F55\u5427" : `\u5E74\u5EA6\u56DE\u987E \xB7 \u7EDF\u8BA1\u81F3 ${formatMonthDay(overview.countedTo)} \xB7 \u5171 ${monthCount} \u4E2A\u6708`;
    return `<div class="nd-year-view">
      <section class="nd-hero nd-hero-range nd-year-hero">
        <span class="nd-hero-orb nd-orb-a"></span><span class="nd-hero-orb nd-orb-b"></span>
        <div class="nd-range-main">
          <div class="nd-range-kicker">\u5E74\u89C6\u56FE${isCurrentYear ? " \xB7 \u4ECA\u5E74" : ""}</div>
          <h2 class="nd-range-title">${year}\u5E74</h2>
          <p class="nd-range-sub">${subline}</p>
        </div>
        <div class="nd-range-controls">
          <div class="nd-hero-nav">
            <button type="button" class="nd-hero-iconbtn" data-action="prev-year" aria-label="\u4E0A\u4E00\u5E74" title="\u4E0A\u4E00\u5E74">${icon("chevron-left", 18)}</button>
            <button type="button" class="nd-hero-today" data-action="go-today">${isCurrentYear ? "\u56DE\u5230\u4ECA\u5929" : "\u56DE\u5230\u4ECA\u5E74"}</button>
            <button type="button" class="nd-hero-iconbtn" data-action="next-year" aria-label="\u4E0B\u4E00\u5E74" title="\u4E0B\u4E00\u5E74">${icon("chevron-right", 18)}</button>
          </div>
        </div>
        <div class="nd-range-stats">
          <div><span>\u5B8C\u6210\u6253\u5361</span><strong>${overview.totalDone}<em>/${overview.totalSlots}</em></strong></div>
          <div><span>\u5B8C\u6210\u7387</span><strong>${overview.totalSlots > 0 ? `${overview.rate}<em>%</em>` : "\u2014"}</strong></div>
          <div><span>\u7ECF\u671F</span><strong>${overview.periodDays}<em> \u5929</em></strong></div>
          <div><span>\u4F53\u91CD\u8BB0\u5F55</span><strong>${overview.weightCount}<em> \u6B21</em></strong></div>
        </div>
      </section>
      <div class="nd-year-legend">
        <span class="nd-year-legend-label">\u6253\u5361\u5F3A\u5EA6</span>
        <span class="nd-year-heat-scale">${[0, 1, 2, 3, 4, 5].map((n) => `<i class="nd-year-swatch heat-${n}" title="${n === 0 ? "\u672A\u6253\u5361" : `\u5B8C\u6210 ${n} \u9879`}"></i>`).join("")}</span>
        <span class="nd-year-legend-note">\u5C11 \u2192 \u591A</span>
        <span class="nd-legend-sep"></span>
        <span class="nd-year-legend-item"><i class="nd-year-period-mark"></i>\u7ECF\u671F</span>
        <span class="nd-year-legend-item"><i class="nd-year-today-mark"></i>\u4ECA\u5929</span>
        <span class="nd-year-legend-tip">\u70B9\u51FB\u6708\u4EFD\u770B\u6708\u89C6\u56FE\uFF0C\u70B9\u51FB\u65E5\u671F\u770B\u5F53\u5929</span>
      </div>
      <div class="nd-year-grid">${monthCards}</div>
    </div>`;
  }
  /* ---------------------------------- chart --------------------------------- */
  redrawChart() {
    var _a, _b;
    const chartEl = this.contentEl.querySelector(".nd-chart");
    if (!chartEl) {
      (_a = this.resizeObserver) == null ? void 0 : _a.disconnect();
      this.resizeObserver = null;
      this.observedChartEl = null;
      return;
    }
    const measured = Math.floor(chartEl.clientWidth || 0);
    const width = Math.max(280, measured || 620);
    setHtml(chartEl, this.buildWeightChart(width));
    this.lastChartWidth = width;
    if (this.observedChartEl !== chartEl) {
      (_b = this.resizeObserver) == null ? void 0 : _b.disconnect();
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
  buildWeightChart(width) {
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
        <p>\u8BB0\u5F55\u7B2C\u4E00\u7B14\u4F53\u91CD\u540E\uFF0C\u8FD9\u91CC\u4F1A\u751F\u6210\u6298\u7EBF\u56FE</p>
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
    const xFor = (i) => n === 1 ? pad.l + plotW / 2 : pad.l + plotW * i / (n - 1);
    const yFor = (value) => pad.t + plotH - (value - yMin) / span * plotH;
    const coords = points.map((p, i) => ({ x: Number(xFor(i).toFixed(2)), y: Number(yFor(p.kg).toFixed(2)), ...p }));
    const gridLines = [];
    const yLabels = [];
    const ticks = 3;
    for (let i = 0; i <= ticks; i++) {
      const value = yMin + span * i / ticks;
      const y = pad.t + plotH - plotH * i / ticks;
      gridLines.push(`<line x1="${pad.l}" y1="${y.toFixed(1)}" x2="${w - pad.r}" y2="${y.toFixed(1)}" stroke="#e9ebf8" stroke-width="1" stroke-dasharray="${i === 0 ? "0" : "4 5"}"/>`);
      yLabels.push(`<text x="${pad.l - 9}" y="${(y + 4).toFixed(1)}" text-anchor="end" class="nd-chart-ylabel">${value.toFixed(1)}</text>`);
    }
    const maxXLabels = w < 430 ? 4 : 6;
    const indices = [];
    if (n <= maxXLabels) {
      for (let i = 0; i < n; i++) indices.push(i);
    } else {
      for (let k = 0; k < maxXLabels; k++) {
        const idx = Math.round(k * (n - 1) / (maxXLabels - 1));
        if (!indices.includes(idx)) indices.push(idx);
      }
    }
    const xLabels = indices.map((i) => {
      const anchor = n === 1 ? "middle" : i === 0 ? "start" : i === n - 1 ? "end" : "middle";
      return `<text x="${coords[i].x.toFixed(1)}" y="${h - 8}" text-anchor="${anchor}" class="nd-chart-xlabel">${formatShort(coords[i].date)}</text>`;
    }).join("");
    const linePath = coords.map((c, i) => `${i === 0 ? "M" : "L"}${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(" ");
    const areaPath = `${linePath} L${coords[n - 1].x.toFixed(1)} ${baseY.toFixed(1)} L${coords[0].x.toFixed(1)} ${baseY.toFixed(1)} Z`;
    const dots = coords.map((c, i) => {
      const isLatest = i === n - 1;
      return `<circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="${isLatest ? 5 : 3.6}" fill="#ffffff" stroke="${isLatest ? "#6270DA" : "#8492EA"}" stroke-width="${isLatest ? 3 : 2.2}"><title>${formatDot(c.date)} \xB7 ${c.kg.toFixed(1)} kg</title></circle>`;
    }).join("");
    const last = coords[n - 1];
    const latestAnchor = last.x > w - 70 ? "end" : last.x < pad.l + 46 ? "start" : "middle";
    const latestLabelY = last.y - 13 < 15 ? last.y + 21 : last.y - 13;
    const latestLabel = `<text x="${last.x.toFixed(1)}" y="${latestLabelY.toFixed(1)}" text-anchor="${latestAnchor}" class="nd-chart-latest">${last.kg.toFixed(1)} kg</text>`;
    const singleHint = n === 1 ? `<text x="${(pad.l + plotW / 2).toFixed(1)}" y="${(pad.t + plotH / 2 + 34).toFixed(1)}" text-anchor="middle" class="nd-chart-hint">\u518D\u8BB0\u5F55\u4E00\u6B21\uFF0C\u5C31\u4F1A\u8FDE\u6210\u6298\u7EBF</text>` : "";
    return `<svg class="nd-chart-svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="\u4F53\u91CD\u53D8\u5316\u6298\u7EBF\u56FE\uFF0C\u6700\u8FD1 ${n} \u6B21\u8BB0\u5F55">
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
  handleClick(evt) {
    const target = evt.target;
    const actionEl = target == null ? void 0 : target.closest("[data-action]");
    if (!actionEl) return;
    const action = actionEl.dataset.action;
    switch (action) {
      case "set-mode": {
        const mode = actionEl.dataset.mode;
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
        const key = actionEl.dataset.check;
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
  handleKeydown(evt) {
    if (evt.key !== "Enter" && evt.key !== " ") return;
    const target = evt.target;
    if (!target) return;
    const clickable = target.closest(".nd-clickable[data-action='toggle-panel']");
    if (clickable && target === clickable) {
      evt.preventDefault();
      clickable.click();
    }
  }
  handleInput(evt) {
    const target = evt.target;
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
  handleChange(evt) {
    var _a;
    const target = evt.target;
    if (((_a = target == null ? void 0 : target.dataset) == null ? void 0 : _a.field) === "jump-date") {
      if (isValidISO(target.value)) {
        this.selectedDate = target.value;
        this.mode = "day";
        this.render();
      } else {
        target.value = this.selectedDate;
      }
    }
  }
  handleSubmit(evt) {
    var _a;
    const form = (_a = evt.target) == null ? void 0 : _a.closest("form[data-form]");
    if (!form) return;
    evt.preventDefault();
    const kind = form.dataset.form;
    if (kind === "add-exercise") {
      const input = form.querySelector(".nd-exercise-input");
      const name = (input == null ? void 0 : input.value.trim()) || "";
      if (!name) {
        input == null ? void 0 : input.focus();
        return;
      }
      this.addExercise(name);
    } else if (kind === "add-weight") {
      const dateInput = form.querySelector(".nd-weight-date");
      const kgInput = form.querySelector(".nd-weight-kg");
      const date = (dateInput == null ? void 0 : dateInput.value) || "";
      const kg = Number(kgInput == null ? void 0 : kgInput.value);
      if (!isValidISO(date) || !Number.isFinite(kg) || kg < 20 || kg > 300) {
        new import_obsidian.Notice("Nice Day\uFF1A\u8BF7\u8F93\u5165\u6709\u6548\u7684\u65E5\u671F\u548C\u4F53\u91CD\uFF0820\u2013300 kg\uFF09\u3002");
        return;
      }
      const rounded = Math.round(kg * 100) / 100;
      const existing = this.plugin.data.weights.find((w) => w.date === date);
      if (existing) existing.kg = rounded;
      else this.plugin.data.weights.push({ date, kg: rounded });
      this.plugin.data.weights.sort((a, b) => a.date.localeCompare(b.date));
      this.plugin.queueSave();
      new import_obsidian.Notice(`Nice Day\uFF1A\u5DF2\u8BB0\u5F55 ${formatMonthDay(date)} \u4F53\u91CD ${rounded.toFixed(1)} kg`, 2500);
      this.render(true);
    } else if (kind === "add-period") {
      const startInput = form.querySelector(".nd-period-start");
      const endInput = form.querySelector(".nd-period-end");
      const noteInput = form.querySelector(".nd-period-note");
      const start = (startInput == null ? void 0 : startInput.value) || "";
      const end = (endInput == null ? void 0 : endInput.value) || "";
      if (!isValidISO(start)) {
        new import_obsidian.Notice("Nice Day\uFF1A\u8BF7\u9009\u62E9\u7ECF\u671F\u5F00\u59CB\u65E5\u671F\u3002");
        return;
      }
      if (end && (!isValidISO(end) || end < start)) {
        new import_obsidian.Notice("Nice Day\uFF1A\u7ED3\u675F\u65E5\u671F\u4E0D\u80FD\u65E9\u4E8E\u5F00\u59CB\u65E5\u671F\u3002");
        return;
      }
      const today = todayISO();
      const overlap = periodOverlaps(this.plugin.data.periods, start, end, today);
      if (overlap) {
        new import_obsidian.Notice(`Nice Day\uFF1A\u4E0E\u5DF2\u6709\u8BB0\u5F55\uFF08${formatDot(overlap.start)} \u2013 ${overlap.end ? formatDot(overlap.end) : "\u8FDB\u884C\u4E2D"}\uFF09\u65E5\u671F\u91CD\u53E0\uFF0C\u8BF7\u68C0\u67E5\u3002`, 5e3);
        return;
      }
      this.plugin.data.periods.push({
        id: `period-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        start,
        end,
        note: (noteInput == null ? void 0 : noteInput.value.trim()) || ""
      });
      this.plugin.data.periods = sortedPeriods(this.plugin.data.periods);
      this.plugin.queueSave();
      this.render(true);
    }
  }
  /* --------------------------------- actions -------------------------------- */
  toggleCheck(key) {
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
  toggleStudyDay(date) {
    const day = ensureDay(this.plugin.data, date);
    day.study.done = !day.study.done;
    day.updatedAt = Date.now();
    this.plugin.queueSave();
    this.updateStudyPointDom(date);
    this.updateStudyProgressDom();
    this.updateStudyMoreDom();
    if (date === this.selectedDate) this.updateCardDom("study", day.study.done);
  }
  toggleExercise(index) {
    if (!Number.isInteger(index)) return;
    const day = ensureDay(this.plugin.data, this.selectedDate);
    const item = day.fitness.items[index];
    if (!item) return;
    item.done = !item.done;
    day.updatedAt = Date.now();
    this.plugin.queueSave();
    this.updateExerciseDom(index);
  }
  addExercise(rawName) {
    const name = clampText(rawName.replace(/\s+/g, " ").trim(), 60);
    if (!name) return;
    const day = ensureDay(this.plugin.data, this.selectedDate);
    if (day.fitness.items.some((item) => item.name === name)) {
      new import_obsidian.Notice("Nice Day\uFF1A\u4ECA\u5929\u5DF2\u7ECF\u6709\u8FD9\u4E2A\u9879\u76EE\u5566\u3002", 2e3);
      return;
    }
    day.fitness.items.push({
      id: `ex-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name,
      done: false
    });
    day.updatedAt = Date.now();
    this.plugin.queueSave();
    this.render(true);
    window.requestAnimationFrame(() => {
      var _a;
      (_a = this.contentEl.querySelector(".nd-exercise-input")) == null ? void 0 : _a.focus();
    });
  }
  removeExercise(index) {
    const day = ensureDay(this.plugin.data, this.selectedDate);
    if (!day.fitness.items[index]) return;
    day.fitness.items.splice(index, 1);
    day.updatedAt = Date.now();
    this.plugin.queueSave();
    this.render(true);
  }
  togglePanel(panel) {
    if (panel === "schedule") {
      this.expanded.schedule = !this.expanded.schedule;
      const open2 = this.expanded.schedule;
      const chip = this.contentEl.querySelector(".nd-schedule-chip");
      const editor = this.contentEl.querySelector(".nd-schedule-editor");
      chip == null ? void 0 : chip.classList.toggle("is-open", open2);
      chip == null ? void 0 : chip.setAttribute("aria-expanded", String(open2));
      editor == null ? void 0 : editor.classList.toggle("is-open", open2);
      return;
    }
    if (panel === "weight") {
      this.expanded.weight = !this.expanded.weight;
      const open2 = this.expanded.weight;
      const block = this.contentEl.querySelector(".nd-weight-block");
      block == null ? void 0 : block.classList.toggle("is-open", open2);
      const toggle = block == null ? void 0 : block.querySelector(".nd-weight-toggle");
      toggle == null ? void 0 : toggle.setAttribute("aria-expanded", String(open2));
      if (open2) window.requestAnimationFrame(() => this.redrawChart());
      return;
    }
    if (!(panel in this.expanded)) return;
    this.expanded[panel] = !this.expanded[panel];
    const open = this.expanded[panel];
    const card = this.contentEl.querySelector(`.nd-collapsible[data-card="${panel}"]`);
    if (card) {
      card.classList.toggle("is-open", open);
      const trigger = card.querySelector(".nd-clickable");
      trigger == null ? void 0 : trigger.setAttribute("aria-expanded", String(open));
    }
  }
  openReview(kind, date) {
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
  openSource(file, heading) {
    const folder = (this.plugin.data.settings.profDir || "").replace(/\/+$/g, "").replace(/^\/+/g, "");
    if (!folder) {
      new import_obsidian.Notice("Nice Day\uFF1A\u8BF7\u5148\u5728\u63D2\u4EF6\u8BBE\u7F6E\u4E2D\u586B\u5199\u4E13\u4E1A\u5B66\u4E60\u7B14\u8BB0\u6587\u4EF6\u5939\u3002");
      return;
    }
    const path = `${folder}/${file}`;
    const abstract = this.app.vault.getAbstractFileByPath(path);
    if (!abstract) {
      new import_obsidian.Notice(`Nice Day\uFF1A\u627E\u4E0D\u5230\u539F\u6587\u7B14\u8BB0
${path}
\u8BF7\u5728\u300C\u8BBE\u7F6E \u2192 Nice Day\u300D\u4E2D\u68C0\u67E5\u4E13\u4E1A\u5B66\u4E60\u7B14\u8BB0\u6587\u4EF6\u5939\u3002`, 7e3);
      return;
    }
    const link = `${path.replace(/\.md$/i, "")}#${heading}`;
    void this.app.workspace.openLinkText(link, "", "tab");
  }
  startPeriod() {
    const today = todayISO();
    if (getOngoingPeriod(this.plugin.data.periods, today)) return;
    const start = today;
    if (periodOverlaps(this.plugin.data.periods, start, "", today)) {
      new import_obsidian.Notice("Nice Day\uFF1A\u4ECA\u5929\u5DF2\u6709\u7ECF\u671F\u8BB0\u5F55\uFF0C\u8BF7\u68C0\u67E5\u5DF2\u6709\u8BB0\u5F55\u3002");
      return;
    }
    this.plugin.data.periods.push({
      id: `period-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      start,
      end: "",
      note: ""
    });
    this.plugin.data.periods = sortedPeriods(this.plugin.data.periods);
    this.plugin.queueSave();
    new import_obsidian.Notice("Nice Day\uFF1A\u5DF2\u8BB0\u5F55\u7ECF\u671F\u5F00\u59CB\uFF0C\u8BB0\u5F97\u7167\u987E\u597D\u81EA\u5DF1\u3002", 3e3);
    this.render(true);
  }
  endPeriod() {
    const today = todayISO();
    const ongoing = getOngoingPeriod(this.plugin.data.periods, today);
    if (!ongoing) return;
    ongoing.end = today < ongoing.start ? ongoing.start : today;
    this.plugin.data.periods = sortedPeriods(this.plugin.data.periods);
    this.plugin.queueSave();
    new import_obsidian.Notice("Nice Day\uFF1A\u5DF2\u8BB0\u5F55\u7ECF\u671F\u7ED3\u675F\u3002", 2500);
    this.render(true);
  }
  autofillReview(kind) {
    const today = todayISO();
    const data = this.plugin.data;
    const review = kind === "week" ? ensureWeekReview(data, this.selectedDate) : ensureMonthReview(data, this.selectedDate);
    const generated = autoSummaryText(data, kind, this.selectedDate, today);
    review.summary = review.summary.trim() ? `${review.summary.trimEnd()}
${generated}` : generated;
    review.updatedAt = Date.now();
    this.plugin.queueSave();
    const cardId = kind === "week" ? "weekReview" : "monthReview";
    const card = this.contentEl.querySelector(`[data-card="${cardId}"]`);
    const textarea = card == null ? void 0 : card.querySelector(`textarea[data-field="${kind}-summary"]`);
    if (textarea) {
      textarea.value = review.summary;
      autoGrowTextarea(textarea);
    }
    this.updateReviewHeader(kind);
    new import_obsidian.Notice("Nice Day\uFF1A\u5DF2\u6839\u636E\u6253\u5361\u6570\u636E\u751F\u6210\u5C0F\u7ED3\uFF0C\u4F60\u53EF\u4EE5\u7EE7\u7EED\u8865\u5145\u611F\u53D7\u548C\u5EFA\u8BAE\u3002", 3e3);
  }
  scrollToCard(cardId) {
    window.requestAnimationFrame(() => {
      const el = this.contentEl.querySelector(`[data-card="${cardId}"]`);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }
  /* ------------------------------ DOM updaters ------------------------------ */
  updateCardDom(key, done) {
    const card = this.contentEl.querySelector(`.nd-card[data-card="${key}"]`);
    if (!card) return;
    card.classList.toggle("is-done", done);
    const btn = card.querySelector(".nd-check");
    if (btn) {
      btn.setAttribute("aria-pressed", String(done));
      btn.setAttribute("aria-label", done ? "\u53D6\u6D88\u5B8C\u6210" : "\u6807\u8BB0\u5B8C\u6210");
      btn.title = done ? "\u70B9\u51FB\u53D6\u6D88\u5B8C\u6210" : "\u70B9\u51FB\u5B8C\u6210\u6253\u5361";
    }
    const status = card.querySelector(".nd-card-status");
    if (status) status.textContent = done ? "\u5DF2\u5B8C\u6210" : "\u672A\u6253\u5361";
  }
  updateStudyProgressDom() {
    const plan = getWeekStudyPlan(this.selectedDate);
    const count = studyDoneCount(this.plugin.data, plan);
    const progressEl = this.contentEl.querySelector(".nd-study-progress");
    if (progressEl) progressEl.textContent = `\u5DF2\u5B66 ${count}/${plan.points.length}`;
    const bar = this.contentEl.querySelector(".nd-study-progress-wrap .nd-progress-bar i");
    if (bar) bar.setCssProps({ width: `${plan.points.length ? Math.round(count / plan.points.length * 100) : 0}%` });
  }
  updateStudyPointDom(date) {
    const detail = this.contentEl.querySelector(`.nd-point[data-date="${date}"]`);
    if (!detail) return;
    const done = readDay(this.plugin.data, date).study.done;
    detail.classList.toggle("is-done", done);
    const state = detail.querySelector(".nd-point-state");
    if (state) state.textContent = done ? "\u5DF2\u5B66" : "\u5F85\u5B66";
    const btn = detail.querySelector(".nd-point-toggle");
    if (btn) {
      btn.classList.toggle("is-done", done);
      setHtml(btn, done ? `${icon("check", 14)} \u5DF2\u5B66\u4E60` : "\u6807\u8BB0\u5DF2\u5B66\u4E60");
    }
  }
  updateStudyMoreDom() {
    const more = this.contentEl.querySelector(".nd-study-more");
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
    const el = more.querySelector(".nd-study-more-done");
    if (el) el.textContent = `\u5DF2\u5B66 ${done}/${total}`;
  }
  updateExerciseDom(index) {
    const day = readDay(this.plugin.data, this.selectedDate);
    const row = this.contentEl.querySelector(`.nd-exercise-item[data-exercise-index="${index}"]`);
    const item = day.fitness.items[index];
    if (row && item) {
      row.classList.toggle("is-done", item.done);
      const btn = row.querySelector(".nd-item-check");
      if (btn) btn.setAttribute("aria-pressed", String(item.done));
    }
    const count = day.fitness.items.filter((i) => i.done).length;
    const countEl = this.contentEl.querySelector(".nd-exercise-count");
    if (countEl) countEl.textContent = `${count}/${day.fitness.items.length} \u9879\u5DF2\u5B8C\u6210`;
  }
  updateMoodDom(day) {
    const card = this.contentEl.querySelector('[data-card="highlight"]');
    if (!card) return;
    card.querySelectorAll(".nd-mood").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.mood === day.highlight.mood);
    });
    this.updateHighlightPreview(day);
  }
  updateHighlightPreview(day) {
    const preview = this.contentEl.querySelector('[data-card="highlight"] .nd-card-preview');
    if (preview) preview.textContent = this.highlightPreview(day);
  }
  updateReviewHeader(kind) {
    const today = todayISO();
    const cardId = kind === "week" ? "weekReview" : "monthReview";
    const card = this.contentEl.querySelector(`[data-card="${cardId}"]`);
    if (!card) return;
    const review = kind === "week" ? weekReview(this.plugin.data, this.selectedDate) : monthReview(this.plugin.data, this.selectedDate);
    const due = kind === "week" ? weekEnd(this.selectedDate) === today : lastDayOfMonth(this.selectedDate) === today;
    const status = reviewStatusLabel(review, due);
    card.classList.toggle("is-filled", hasReview(review));
    const pill = card.querySelector(".nd-status-pill");
    if (pill) {
      pill.textContent = status.text;
      pill.className = `nd-status-pill tone-${status.tone}`;
    }
  }
  updateScheduleDom(value, syncInput) {
    const chip = this.contentEl.querySelector(".nd-schedule-chip");
    if (!chip) return;
    chip.classList.toggle("has-value", !!value);
    const label = chip.querySelector("[data-schedule-label]");
    if (label) label.textContent = value || "\u5B89\u6392";
    const input = this.contentEl.querySelector(".nd-schedule-input");
    if (syncInput && input) input.value = value;
    this.contentEl.querySelectorAll(".nd-sched-preset").forEach((btn) => {
      btn.classList.toggle("is-active", (btn.dataset.value || "") === value);
    });
  }
};
function clampToWeek(date, fallbackToday) {
  const start = weekStart(date);
  const end = addDays(start, 6);
  if (fallbackToday >= start && fallbackToday <= end) return fallbackToday;
  return date < start ? start : date > end ? end : date;
}

// src/main.ts
var NiceDayPlugin = class extends import_obsidian2.Plugin {
  constructor() {
    super(...arguments);
    this.saveTimer = null;
  }
  async onload() {
    this.data = normalizeData(await this.loadData());
    this.registerView(VIEW_TYPE_NICE_DAY, (leaf) => new NiceDayView(leaf, this));
    this.addRibbonIcon("calendar-days", "Nice Day \u6253\u5361", () => {
      void this.activateView();
    });
    this.addCommand({
      id: "open-dashboard",
      name: "\u6253\u5F00\u6253\u5361\u9875",
      callback: () => {
        void this.activateView();
      }
    });
    this.addSettingTab(new NiceDaySettingTab(this.app, this));
    this.app.workspace.onLayoutReady(() => {
      if (this.data.settings.autoOpen) {
        void this.activateView();
      }
      window.setTimeout(() => this.maybeRemind(), 1400);
    });
  }
  onunload() {
    if (this.saveTimer !== null) {
      window.clearTimeout(this.saveTimer);
      this.saveTimer = null;
    }
    void this.saveData(this.data);
  }
  async activateView() {
    var _a;
    const workspace = this.app.workspace;
    let leaf = (_a = workspace.getLeavesOfType(VIEW_TYPE_NICE_DAY)[0]) != null ? _a : null;
    if (!leaf) {
      leaf = workspace.getLeaf(true);
      await leaf.setViewState({ type: VIEW_TYPE_NICE_DAY, active: true });
    }
    await workspace.revealLeaf(leaf);
  }
  queueSave() {
    if (this.saveTimer !== null) window.clearTimeout(this.saveTimer);
    this.saveTimer = window.setTimeout(() => {
      this.saveTimer = null;
      void this.saveData(this.data);
    }, 220);
  }
  async saveNow() {
    if (this.saveTimer !== null) {
      window.clearTimeout(this.saveTimer);
      this.saveTimer = null;
    }
    await this.saveData(this.data);
  }
  refreshViews() {
    for (const leaf of this.app.workspace.getLeavesOfType(VIEW_TYPE_NICE_DAY)) {
      const view = leaf.view;
      if (view instanceof NiceDayView) view.refresh();
    }
  }
  maybeRemind() {
    const today = todayISO();
    if (this.data.lastReminder === today) return;
    const parts = [];
    if (isSunday(today) && !hasReview(this.data.weekly[weekStart(today)])) {
      parts.push("\u4ECA\u5929\u662F\u5468\u65E5\uFF0C\u8BB0\u5F97\u5199\u672C\u5468\u603B\u7ED3");
    }
    if (isLastDayOfMonth(today) && !hasReview(this.data.monthly[monthKey(today)])) {
      parts.push("\u4ECA\u5929\u662F\u672C\u6708\u6700\u540E\u4E00\u5929\uFF0C\u8BB0\u5F97\u5199\u672C\u6708\u603B\u7ED3");
    }
    if (isSunday(today)) {
      parts.push("\u672C\u5468\u4E13\u4E1A\u603B\u7ED3\u5DF2\u751F\u6210\uFF0C\u590D\u4E60\u4E00\u4E0B\u672C\u5468\u7684 7 \u4E2A\u77E5\u8BC6\u70B9\u5427");
    }
    if (!parts.length) return;
    this.data.lastReminder = today;
    this.queueSave();
    new import_obsidian2.Notice(`Nice Day \xB7 ${parts.join("\uFF1B")}`, 9e3);
  }
};
var NiceDaySettingTab = class extends import_obsidian2.PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }
  display() {
    const { containerEl } = this;
    containerEl.empty();
    containerEl.addClass("nd-settings");
    new import_obsidian2.Setting(containerEl).setName("\u8BBE\u7F6E").setHeading();
    new import_obsidian2.Setting(containerEl).setName("\u6253\u5F00 Obsidian \u65F6\u81EA\u52A8\u663E\u793A\u6253\u5361\u9875").setDesc("\u9ED8\u8BA4\u5F00\u542F\u3002\u5173\u95ED\u540E\uFF0C\u53EF\u4EE5\u70B9\u51FB\u5DE6\u4FA7\u680F\u7684\u65E5\u5386\u56FE\u6807\uFF0C\u6216\u5728\u547D\u4EE4\u9762\u677F\u641C\u7D22\u300CNice Day\u300D\u6253\u5F00\u6253\u5361\u9875\u3002").addToggle(
      (toggle) => toggle.setValue(this.plugin.data.settings.autoOpen).onChange(async (value) => {
        this.plugin.data.settings.autoOpen = value;
        await this.plugin.saveNow();
      })
    );
    new import_obsidian2.Setting(containerEl).setName("\u4E13\u4E1A\u5B66\u4E60\u7B14\u8BB0\u6587\u4EF6\u5939").setDesc("\u300C\u67E5\u770B\u539F\u6587\u300D\u4F1A\u8DF3\u8F6C\u5230\u8FD9\u4E2A\u6587\u4EF6\u5939\u91CC\u7684\u300A\u513F\u79D1\u5B66\u300B\u89C4\u57F9\u7B14\u8BB0\u3002\u8BF7\u586B\u5199 vault \u5185\u7684\u76F8\u5BF9\u8DEF\u5F84\uFF1B\u5982\u679C\u79FB\u52A8\u4E86\u7B14\u8BB0\u6587\u4EF6\u5939\uFF0C\u5728\u8FD9\u91CC\u540C\u6B65\u4FEE\u6539\u5373\u53EF\u3002").addText(
      (text) => text.setPlaceholder(DEFAULT_PROF_DIR).setValue(this.plugin.data.settings.profDir).onChange((value) => {
        this.plugin.data.settings.profDir = value.trim() || DEFAULT_PROF_DIR;
        this.plugin.queueSave();
      })
    );
    const section = containerEl.createDiv({ cls: "nd-settings-section" });
    new import_obsidian2.Setting(section).setName("\u5173\u4E8E\u6570\u636E\u4E0E\u63D0\u9192").setHeading();
    section.createEl("p", {
      text: "\u6253\u5361\u3001\u4F53\u91CD\u3001\u7ECF\u671F\u548C\u5468/\u6708\u603B\u7ED3\u90FD\u4FDD\u5B58\u5728\u672C\u63D2\u4EF6\u7684 data.json \u4E2D\uFF0C\u4E0D\u4F1A\u4E0A\u4F20\u5230\u7F51\u7EDC\u3002\u5468\u65E5\u548C\u6BCF\u6708\u6700\u540E\u4E00\u5929\u6253\u5F00 Obsidian \u65F6\u4F1A\u5F39\u51FA\u4E00\u6B21\u6E29\u548C\u63D0\u9192\uFF1B\u5F53\u5929\u518D\u6B21\u6253\u5F00\u4E0D\u4F1A\u91CD\u590D\u63D0\u9192\u3002"
    });
    section.createEl("p", {
      text: "\u4E13\u4E1A\u5B66\u4E60\u6BCF\u5468\u4E00\u81EA\u52A8\u5207\u6362\u4E00\u4E2A\u7CFB\u7EDF\uFF0C\u5E76\u4ECE\u8BE5\u7CFB\u7EDF\u7684\u5C0F\u77E5\u8BC6\u70B9\u6C60\u4E2D\u6309\u5468\u62BD\u9009 7 \u4E2A\u77E5\u8BC6\u70B9\uFF1B\u540C\u4E00\u5468\u5185\u6BCF\u6B21\u6253\u5F00\u770B\u5230\u7684\u90FD\u662F\u540C\u4E00\u7EC4\u5185\u5BB9\uFF0C\u65B9\u4FBF\u5468\u65E5\u590D\u4E60\u3002"
    });
  }
};
