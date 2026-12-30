export interface ExerciseItem {
  id: string;
  name: string;
  done: boolean;
}

export interface FitnessData {
  done: boolean;
  items: ExerciseItem[];
}

export interface NoteCheck {
  done: boolean;
  note: string;
}

export interface HighlightData {
  done: boolean;
  mood: string;
  text: string;
}

export interface StudyData {
  done: boolean;
}

export interface DayData {
  schedule: string;
  fitness: FitnessData;
  cantonese: NoteCheck;
  french: NoteCheck;
  study: StudyData;
  highlight: HighlightData;
  updatedAt: number;
}

export interface WeightEntry {
  date: string;
  kg: number;
}

export interface PeriodRecord {
  id: string;
  start: string;
  end: string;
  note: string;
}

export interface Review {
  summary: string;
  advice: string;
  updatedAt: number;
}

export interface NiceDaySettings {
  autoOpen: boolean;
  profDir: string;
}

export interface NiceDayData {
  version: number;
  days: Record<string, DayData>;
  weights: WeightEntry[];
  periods: PeriodRecord[];
  weekly: Record<string, Review>;
  monthly: Record<string, Review>;
  settings: NiceDaySettings;
  lastReminder?: string;
}

export type ViewMode = "day" | "week" | "month" | "year";
export type CheckKey = "fitness" | "cantonese" | "french" | "study" | "highlight";

export const CHECK_LABELS: Record<CheckKey, string> = {
  fitness: "健身",
  cantonese: "粤语",
  french: "法语",
  study: "专业",
  highlight: "亮点",
};

export const CHECK_KEYS: CheckKey[] = ["fitness", "cantonese", "french", "study", "highlight"];
