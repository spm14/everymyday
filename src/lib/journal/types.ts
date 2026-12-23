export const REST_KIND_IDS = ["sleep", "games", "walks", "reading", "cinema", "hobby"] as const;
export type RestKind = (typeof REST_KIND_IDS)[number];

export const GRADE_KINDS = ["урок", "домашняя", "практика", "контрольная", "зачёт", "экзамен"] as const;
export type GradeKind = (typeof GRADE_KINDS)[number];

export const GRADE_WEIGHT: Record<GradeKind, number> = {
  урок: 1,
  домашняя: 1,
  практика: 1,
  контрольная: 2,
  зачёт: 2,
  экзамен: 3,
};

export const MEAL_SLOTS = ["завтрак", "обед", "ужин", "перекус"] as const;
export type MealSlot = (typeof MEAL_SLOTS)[number];

export const SCALES = [5, 10, 100] as const;
export type Scale = (typeof SCALES)[number];

export type ThemeMode = "light" | "dark" | "system";
export type AccentId = "clay" | "moss" | "sea";

export interface Settings {
  theme: ThemeMode;
  accent: AccentId;
  name: string;
  waterGoal: number;
  demo: boolean;
}

export interface Subject {
  id: string;
  name: string;
  teacher: string;
  scale: Scale;
  createdAt: number;
}

export interface Grade {
  id: string;
  subjectId: string;
  value: number;
  weight: number;
  date: string;
  kind: GradeKind;
  note: string;
  createdAt: number;
}

export interface RestEntry {
  id: string;
  kind: RestKind;
  date: string;
  minutes: number;
  title: string;
  note: string;
  quality: number | null;
  createdAt: number;
}

export interface Meal {
  id: string;
  date: string;
  slot: MealSlot;
  title: string;
  kcal: number | null;
  note: string;
  createdAt: number;
}

export interface WaterLog {
  date: string;
  glasses: number;
}

export interface MoodLog {
  date: string;
  mood: number;
  energy: number;
  workoutMin: number;
  note: string;
}

export interface Note {
  id: string;
  title: string;
  body: string;
  pinned: boolean;
  updatedAt: number;
}

export interface DayMark {
  id: string;
  date: string;
  title: string;
  body: string;
  createdAt: number;
}

export interface Task {
  id: string;
  date: string;
  title: string;
  done: boolean;
  createdAt: number;
}

export interface FocusLog {
  id: string;
  date: string;
  minutes: number;
  label: string;
  createdAt: number;
}

export interface JournalData {
  subjects: Subject[];
  grades: Grade[];
  rest: RestEntry[];
  meals: Meal[];
  water: WaterLog[];
  moods: MoodLog[];
  notes: Note[];
  marks: DayMark[];
  tasks: Task[];
  focus: FocusLog[];
}

export const defaultSettings: Settings = {
  theme: "system",
  accent: "clay",
  name: "",
  waterGoal: 8,
  demo: true,
};

export function blankData(): JournalData {
  return {
    subjects: [],
    grades: [],
    rest: [],
    meals: [],
    water: [],
    moods: [],
    notes: [],
    marks: [],
    tasks: [],
    focus: [],
  };
}
