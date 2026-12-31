import { App, Notice, Plugin, PluginSettingTab, Setting, WorkspaceLeaf } from "obsidian";
import {
  isLastDayOfMonth,
  isSunday,
  monthKey,
  todayISO,
  weekStart,
} from "./date";
import {
  DEFAULT_PROF_DIR,
  hasReview,
  normalizeData,
} from "./store";
import { NiceDayData } from "./types";
import { NiceDayView, VIEW_TYPE_NICE_DAY } from "./view";

export default class NiceDayPlugin extends Plugin {
  data!: NiceDayData;
  private saveTimer: number | null = null;

  async onload(): Promise<void> {
    this.data = normalizeData(await this.loadData());

    this.registerView(VIEW_TYPE_NICE_DAY, (leaf: WorkspaceLeaf) => new NiceDayView(leaf, this));

    this.addRibbonIcon("calendar-days", "Nice Day 打卡", () => {
      void this.activateView();
    });

    this.addCommand({
      id: "open-dashboard",
      name: "打开打卡页",
      callback: () => {
        void this.activateView();
      },
    });

    this.addSettingTab(new NiceDaySettingTab(this.app, this));

    this.app.workspace.onLayoutReady(() => {
      if (this.data.settings.autoOpen) {
        void this.activateView();
      }
      window.setTimeout(() => this.maybeRemind(), 1400);
    });
  }

  onunload(): void {
    if (this.saveTimer !== null) {
      window.clearTimeout(this.saveTimer);
      this.saveTimer = null;
    }
    // Best-effort flush of any debounced changes.
    void this.saveData(this.data);
    // Do not detach leaves here: keeping the custom view state lets Obsidian restore it on next launch.
  }

  async activateView(): Promise<void> {
    const workspace = this.app.workspace;
    let leaf: WorkspaceLeaf | null = workspace.getLeavesOfType(VIEW_TYPE_NICE_DAY)[0] ?? null;
    if (!leaf) {
      leaf = workspace.getLeaf(true);
      await leaf.setViewState({ type: VIEW_TYPE_NICE_DAY, active: true });
    }
    await workspace.revealLeaf(leaf);
  }

  queueSave(): void {
    if (this.saveTimer !== null) window.clearTimeout(this.saveTimer);
    this.saveTimer = window.setTimeout(() => {
      this.saveTimer = null;
      void this.saveData(this.data);
    }, 220);
  }

  async saveNow(): Promise<void> {
    if (this.saveTimer !== null) {
      window.clearTimeout(this.saveTimer);
      this.saveTimer = null;
    }
    await this.saveData(this.data);
  }

  refreshViews(): void {
    for (const leaf of this.app.workspace.getLeavesOfType(VIEW_TYPE_NICE_DAY)) {
      const view = leaf.view;
      if (view instanceof NiceDayView) view.refresh();
    }
  }

  private maybeRemind(): void {
    const today = todayISO();
    if (this.data.lastReminder === today) return;

    const parts: string[] = [];
    if (isSunday(today) && !hasReview(this.data.weekly[weekStart(today)])) {
      parts.push("今天是周日，记得写本周总结");
    }
    if (isLastDayOfMonth(today) && !hasReview(this.data.monthly[monthKey(today)])) {
      parts.push("今天是本月最后一天，记得写本月总结");
    }
    if (isSunday(today)) {
      parts.push("本周专业总结已生成，复习一下本周的 7 个知识点吧");
    }
    if (!parts.length) return;

    this.data.lastReminder = today;
    this.queueSave();
    new Notice(`Nice Day · ${parts.join("；")}`, 9000);
  }
}

class NiceDaySettingTab extends PluginSettingTab {
  plugin: NiceDayPlugin;

  constructor(app: App, plugin: NiceDayPlugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display(): void {
    const { containerEl } = this;
    containerEl.empty();
    containerEl.addClass("nd-settings");

    new Setting(containerEl).setName("Nice Day 设置").setHeading();

    new Setting(containerEl)
      .setName("打开 Obsidian 时自动显示打卡页")
      .setDesc("默认开启。关闭后，可以点击左侧栏的日历图标，或在命令面板搜索「Nice Day」打开打卡页。")
      .addToggle((toggle) =>
        toggle.setValue(this.plugin.data.settings.autoOpen).onChange(async (value) => {
          this.plugin.data.settings.autoOpen = value;
          await this.plugin.saveNow();
        }),
      );

    new Setting(containerEl)
      .setName("专业学习笔记文件夹")
      .setDesc("「查看原文」会跳转到这个文件夹里的《儿科学》规培笔记。请填写 vault 内的相对路径；如果移动了笔记文件夹，在这里同步修改即可。")
      .addText((text) =>
        text
          .setPlaceholder(DEFAULT_PROF_DIR)
          .setValue(this.plugin.data.settings.profDir)
          .onChange((value) => {
            this.plugin.data.settings.profDir = value.trim() || DEFAULT_PROF_DIR;
            this.plugin.queueSave();
          }),
      );

    const section = containerEl.createDiv({ cls: "nd-settings-section" });
    new Setting(section).setName("关于数据与提醒").setHeading();
    section.createEl("p", {
      text: "打卡、体重、经期和周/月总结都保存在本插件的 data.json 中，不会上传到网络。周日和每月最后一天打开 Obsidian 时会弹出一次温和提醒；当天再次打开不会重复提醒。",
    });
    section.createEl("p", {
      text: "专业学习每周一自动切换一个系统，并从该系统的小知识点池中按周抽选 7 个知识点；同一周内每次打开看到的都是同一组内容，方便周日复习。",
    });
  }
}
