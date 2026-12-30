# Nice Day

A light, minimal daily check-in dashboard for Obsidian — soft periwinkle palette, desktop and mobile friendly.

![Nice Day daily view](./assets/screenshot-day.png)

## Overview

Nice Day opens a calm check-in page when Obsidian starts. It keeps your daily habits, learning, mood, shift schedule, cycle records, and reviews in one place. Everything is stored locally in the plugin's `data.json`; the plugin makes no network requests and collects no telemetry.

## Features

- **Daily check-ins** — fitness, Cantonese, French, professional study, and daily highlight. Click the round check button to mark an item done; the card turns a lighter periwinkle completion color.
- **Fitness & weight** — add custom exercise items for each day. The weight section is collapsed by default; expand it to log weight and view a responsive line chart (latest 14 entries) plus recent records.
- **Professional study** — draws small knowledge points from 13 systems of the *Pediatrics* standardized training notes bundled with the vault where this plugin was created. One system rotates each Monday; 7 points are drawn deterministically per week. On regular days only today's point is displayed (expandable to the other 6 for the week). On Sundays the weekly summary is expanded for review. Each point links to the original note heading.
- **Shift schedule** — compact picker with six presets: 白班 (day shift), 夜班 (night shift), 出夜 (post-night), 中班 (middle shift), 休息 (off), 旅游 (travel). Click an active option again to clear it.
- **Daily highlight** — collapsed by default; choose a mood and write a few lines.
- **Cycle tracking** — collapsed by default; start/end a period, manually add records, view history, average cycle, and predicted next date. Period days are marked in calendars.
- **Weekly & monthly reviews** — collapsed by default; on Sundays and the last day of each month a reminder banner appears. Each review includes automatic statistics, a "generate data summary" button, fields for activities/state, and suggestions for the next week/month.
- **Views** — Daily, Week, Month, and Year.
  - Week view keeps Monday–Sunday in one 7-column row; each day shows all 5 check-ins, shift, cycle/weight tags, and a right arrow to open the day.
  - Month view is a calendar with five completion dots per day and a legend.
  - Year view shows 12 mini heatmap calendars, annual stats, period/today markers, and lets you click a month or a day to drill down.
- **Responsive** — uses CSS container queries so the layout adapts to the actual pane width. It stays compact in a ~500px sidebar-open pane and on phones.

| Week view | Year view |
| --- | --- |
| ![Week view](./assets/screenshot-week.png) | ![Year view](./assets/screenshot-year.png) |

## Mobile

The manifest has `"isDesktopOnly": false`; there is no separate mobile build.

### iPhone / iPad (iCloud)

1. Sign in to the same Apple ID on Mac and iPhone, and allow Obsidian to use iCloud Drive.
2. On iPhone, install Obsidian and choose **Open folder as vault** → the existing Obsidian vault in iCloud Drive (do not create a new empty vault).
3. Open **Settings → Community plugins**, turn off **Restricted mode**, and enable **Nice Day**.
4. If the dashboard is not shown, click the calendar ribbon icon or search for “Nice Day” in the command palette.

### Android / other sync methods

Sync the complete vault (including `.obsidian/plugins/nice-day/` and `.obsidian/community-plugins.json`) with Obsidian Sync, Syncthing, or Git, then enable **Nice Day** under Community plugins. With Obsidian Sync, enable syncing of community plugins / plugin configuration. If the config folder is not synced, copy the `nice-day` folder into `.obsidian/plugins/` manually.

Data lives in `.obsidian/plugins/nice-day/data.json`. Avoid editing the same day on two devices at once; wait for sync to finish.

## Manual installation (before community listing)

Copy `main.js`, `manifest.json`, and `styles.css` into:

```
<your vault>/.obsidian/plugins/nice-day/
```

Then enable **Nice Day** under Settings → Community plugins. The professional study links expect the 13 notes from `02专业学习/03本科+考研/02-儿科学规培`; the folder path can be changed in plugin settings.

## Development

```bash
npm install
npm run build     # type-check + bundle src/main.ts -> main.js
npm run dev       # watch mode
```

Source layout:

- `src/main.ts` — plugin entry, auto-open, reminders, settings tab
- `src/view.ts` — daily/week/month/year views, chart, interactions
- `src/knowledge.ts` — 13 systems, 136 knowledge points, weekly rotation and draw
- `src/store.ts` — data normalization, period/statistics/review calculations
- `src/date.ts`, `src/types.ts`, `src/ui.ts` — date helpers, types, icon/HTML helpers

Release assets: `main.js`, `manifest.json`, `styles.css` (attached to the GitHub release tagged `1.0.0`).

## Privacy

- No network requests, no analytics, no telemetry.
- No Node.js or Electron APIs; the plugin uses standard Obsidian and Web APIs only.
- All user data stays in the vault-local `data.json`.

## License

[MIT](./LICENSE) © 2026 Evan
