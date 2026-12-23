import { create } from "zustand";
import { persist } from "zustand/middleware";
import { makeSeed } from "@/lib/journal/seed";
import {
  blankData,
  defaultSettings,
  GRADE_KINDS,
  MEAL_SLOTS,
  REST_KIND_IDS,
  type FocusLog,
  type Grade,
  type GradeKind,
  type JournalData,
  type Meal,
  type MealSlot,
  type MoodLog,
  type Note,
  type DayMark,
  type RestEntry,
  type Scale,
  type Settings,
  type Subject,
  type Task,
} from "@/lib/journal/types";

interface JournalState extends JournalData {
  settings: Settings;
  hydrated: boolean;
  addSubject: (input: Omit<Subject, "id" | "createdAt">) => string;
  updateSubject: (id: string, patch: Partial<Omit<Subject, "id" | "createdAt">>) => void;
  removeSubject: (id: string) => void;
  addGrade: (input: Omit<Grade, "id" | "createdAt">) => void;
  updateGrade: (id: string, patch: Partial<Omit<Grade, "id" | "createdAt">>) => void;
  removeGrade: (id: string) => void;
  addRest: (input: Omit<RestEntry, "id" | "createdAt">) => void;
  updateRest: (id: string, patch: Partial<Omit<RestEntry, "id" | "createdAt">>) => void;
  removeRest: (id: string) => void;
  addMeal: (input: Omit<Meal, "id" | "createdAt">) => void;
  updateMeal: (id: string, patch: Partial<Omit<Meal, "id" | "createdAt">>) => void;
  removeMeal: (id: string) => void;
  setWater: (date: string, glasses: number) => void;
  setMood: (entry: MoodLog) => void;
  addNote: (input: { title: string; body: string }) => void;
  updateNote: (id: string, patch: Partial<Pick<Note, "title" | "body" | "pinned">>) => void;
  removeNote: (id: string) => void;
  addMark: (input: Omit<DayMark, "id" | "createdAt">) => void;
  updateMark: (id: string, patch: Partial<Omit<DayMark, "id" | "createdAt">>) => void;
  removeMark: (id: string) => void;
  addTask: (input: { date: string; title: string }) => void;
  toggleTask: (id: string) => void;
  removeTask: (id: string) => void;
  addFocus: (input: Omit<FocusLog, "id" | "createdAt">) => void;
  removeFocus: (id: string) => void;
  setSettings: (patch: Partial<Settings>) => void;
  dismissDemo: () => void;
  resetAll: () => void;
  loadDemo: () => void;
  importRaw: (raw: string) => string | null;
}

function uid(): string {
  return crypto.randomUUID();
}

function snapshot(state: JournalState) {
  return {
    settings: state.settings,
    subjects: state.subjects,
    grades: state.grades,
    rest: state.rest,
    meals: state.meals,
    water: state.water,
    moods: state.moods,
    notes: state.notes,
    marks: state.marks,
    tasks: state.tasks,
    focus: state.focus,
  };
}

export function serializeJournal(state: JournalState): string {
  return JSON.stringify({ version: 1, ...snapshot(state) }, null, 2);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function str(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function num(value: unknown, fallback = 0): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function parseBackup(raw: string): { settings: Settings; data: JournalData } {
  const parsed: unknown = JSON.parse(raw);
  if (!isRecord(parsed) || parsed.version !== 1) {
    throw new Error("Это не резервная копия Суток");
  }
  const settingsRaw = isRecord(parsed.settings) ? parsed.settings : {};
  const theme = settingsRaw.theme;
  const accent = settingsRaw.accent;
  const settings: Settings = {
    theme: theme === "light" || theme === "dark" || theme === "system" ? theme : "system",
    accent: accent === "clay" || accent === "moss" || accent === "sea" ? accent : "clay",
    name: str(settingsRaw.name).slice(0, 40),
    waterGoal: Math.min(16, Math.max(4, Math.round(num(settingsRaw.waterGoal, 8)))),
    demo: false,
  };
  const subjects = Array.isArray(parsed.subjects)
    ? parsed.subjects.filter(isRecord).flatMap((item): Subject[] => {
        const scale = item.scale;
        if (typeof item.id !== "string" || !item.id || typeof item.name !== "string" || !item.name.trim()) {
          return [];
        }
        if (scale !== 5 && scale !== 10 && scale !== 100) return [];
        return [
          {
            id: item.id,
            name: item.name.trim().slice(0, 80),
            teacher: str(item.teacher).slice(0, 80),
            scale: scale as Scale,
            createdAt: num(item.createdAt, Date.now()),
          },
        ];
      })
    : [];
  const subjectIds = new Set(subjects.map((item) => item.id));
  const grades = Array.isArray(parsed.grades)
    ? parsed.grades.filter(isRecord).flatMap((item): Grade[] => {
        const kind = item.kind;
        if (typeof item.id !== "string" || typeof item.subjectId !== "string") return [];
        if (!subjectIds.has(item.subjectId)) return [];
        if (typeof kind !== "string" || !(GRADE_KINDS as readonly string[]).includes(kind)) return [];
        return [
          {
            id: item.id,
            subjectId: item.subjectId,
            value: num(item.value),
            weight: Math.min(5, Math.max(0.5, num(item.weight, 1))),
            date: str(item.date),
            kind: kind as GradeKind,
            note: str(item.note).slice(0, 200),
            createdAt: num(item.createdAt, Date.now()),
          },
        ];
      })
    : [];
  const rest = Array.isArray(parsed.rest)
    ? parsed.rest.filter(isRecord).flatMap((item): RestEntry[] => {
        const kind = item.kind;
        if (typeof item.id !== "string" || typeof kind !== "string") return [];
        if (!(REST_KIND_IDS as readonly string[]).includes(kind)) return [];
        return [
          {
            id: item.id,
            kind: kind as RestEntry["kind"],
            date: str(item.date),
            minutes: Math.max(0, Math.round(num(item.minutes))),
            title: str(item.title).slice(0, 80),
            note: str(item.note).slice(0, 200),
            quality: item.quality == null ? null : Math.min(5, Math.max(1, Math.round(num(item.quality)))),
            createdAt: num(item.createdAt, Date.now()),
          },
        ];
      })
    : [];
  const meals = Array.isArray(parsed.meals)
    ? parsed.meals.filter(isRecord).flatMap((item): Meal[] => {
        const slot = item.slot;
        if (typeof item.id !== "string" || typeof slot !== "string") return [];
        if (!(MEAL_SLOTS as readonly string[]).includes(slot)) return [];
        if (!str(item.title).trim()) return [];
        return [
          {
            id: item.id,
            date: str(item.date),
            slot: slot as MealSlot,
            title: str(item.title).trim().slice(0, 80),
            kcal: item.kcal == null ? null : Math.max(0, Math.round(num(item.kcal))),
            note: str(item.note).slice(0, 200),
            createdAt: num(item.createdAt, Date.now()),
          },
        ];
      })
    : [];
  const data: JournalData = {
    subjects,
    grades,
    rest,
    meals,
    water: Array.isArray(parsed.water)
      ? parsed.water.filter(isRecord).flatMap((item) => {
          if (typeof item.date !== "string") return [];
          return [{ date: item.date, glasses: Math.max(0, Math.round(num(item.glasses))) }];
        })
      : [],
    moods: Array.isArray(parsed.moods)
      ? parsed.moods.filter(isRecord).flatMap((item): MoodLog[] => {
          if (typeof item.date !== "string") return [];
          return [
            {
              date: item.date,
              mood: Math.min(5, Math.max(1, Math.round(num(item.mood, 3)))),
              energy: Math.min(5, Math.max(1, Math.round(num(item.energy, 3)))),
              workoutMin: Math.max(0, Math.round(num(item.workoutMin))),
              note: str(item.note).slice(0, 200),
            },
          ];
        })
      : [],
    notes: Array.isArray(parsed.notes)
      ? parsed.notes.filter(isRecord).flatMap((item): Note[] => {
          if (typeof item.id !== "string") return [];
          return [
            {
              id: item.id,
              title: str(item.title).slice(0, 80),
              body: str(item.body).slice(0, 8000),
              pinned: Boolean(item.pinned),
              updatedAt: num(item.updatedAt, Date.now()),
            },
          ];
        })
      : [],
    marks: Array.isArray(parsed.marks)
      ? parsed.marks.filter(isRecord).flatMap((item): DayMark[] => {
          if (typeof item.id !== "string" || !str(item.title).trim()) return [];
          return [
            {
              id: item.id,
              date: str(item.date),
              title: str(item.title).trim().slice(0, 80),
              body: str(item.body).slice(0, 2000),
              createdAt: num(item.createdAt, Date.now()),
            },
          ];
        })
      : [],
    tasks: Array.isArray(parsed.tasks)
      ? parsed.tasks.filter(isRecord).flatMap((item): Task[] => {
          if (typeof item.id !== "string" || !str(item.title).trim()) return [];
          return [
            {
              id: item.id,
              date: str(item.date),
              title: str(item.title).trim().slice(0, 120),
              done: Boolean(item.done),
              createdAt: num(item.createdAt, Date.now()),
            },
          ];
        })
      : [],
    focus: Array.isArray(parsed.focus)
      ? parsed.focus.filter(isRecord).flatMap((item): FocusLog[] => {
          if (typeof item.id !== "string") return [];
          return [
            {
              id: item.id,
              date: str(item.date),
              minutes: Math.max(1, Math.round(num(item.minutes, 25))),
              label: str(item.label, "Фокус").slice(0, 80),
              createdAt: num(item.createdAt, Date.now()),
            },
          ];
        })
      : [],
  };
  return { settings, data };
}

export const useJournal = create<JournalState>()(
  persist(
    (set) => ({
      ...makeSeed(),
      settings: { ...defaultSettings },
      hydrated: false,
      addSubject: (input) => {
        const id = uid();
        set((state) => ({
          subjects: [...state.subjects, { ...input, id, createdAt: Date.now() }],
        }));
        return id;
      },
      updateSubject: (id, patch) =>
        set((state) => ({
          subjects: state.subjects.map((item) => (item.id === id ? { ...item, ...patch } : item)),
        })),
      removeSubject: (id) =>
        set((state) => ({
          subjects: state.subjects.filter((item) => item.id !== id),
          grades: state.grades.filter((item) => item.subjectId !== id),
        })),
      addGrade: (input) =>
        set((state) => ({
          grades: [...state.grades, { ...input, id: uid(), createdAt: Date.now() }],
        })),
      updateGrade: (id, patch) =>
        set((state) => ({
          grades: state.grades.map((item) => (item.id === id ? { ...item, ...patch } : item)),
        })),
      removeGrade: (id) =>
        set((state) => ({ grades: state.grades.filter((item) => item.id !== id) })),
      addRest: (input) =>
        set((state) => ({
          rest: [...state.rest, { ...input, id: uid(), createdAt: Date.now() }],
        })),
      updateRest: (id, patch) =>
        set((state) => ({
          rest: state.rest.map((item) => (item.id === id ? { ...item, ...patch } : item)),
        })),
      removeRest: (id) => set((state) => ({ rest: state.rest.filter((item) => item.id !== id) })),
      addMeal: (input) =>
        set((state) => ({
          meals: [...state.meals, { ...input, id: uid(), createdAt: Date.now() }],
        })),
      updateMeal: (id, patch) =>
        set((state) => ({
          meals: state.meals.map((item) => (item.id === id ? { ...item, ...patch } : item)),
        })),
      removeMeal: (id) => set((state) => ({ meals: state.meals.filter((item) => item.id !== id) })),
      setWater: (date, glasses) =>
        set((state) => {
          const next = Math.max(0, Math.round(glasses));
          const exists = state.water.some((item) => item.date === date);
          return {
            water: exists
              ? state.water.map((item) => (item.date === date ? { date, glasses: next } : item))
              : [...state.water, { date, glasses: next }],
          };
        }),
      setMood: (entry) =>
        set((state) => {
          const exists = state.moods.some((item) => item.date === entry.date);
          return {
            moods: exists
              ? state.moods.map((item) => (item.date === entry.date ? entry : item))
              : [...state.moods, entry],
          };
        }),
      addNote: (input) =>
        set((state) => ({
          notes: [
            {
              id: uid(),
              title: input.title,
              body: input.body,
              pinned: false,
              updatedAt: Date.now(),
            },
            ...state.notes,
          ],
        })),
      updateNote: (id, patch) =>
        set((state) => ({
          notes: state.notes.map((item) =>
            item.id === id ? { ...item, ...patch, updatedAt: Date.now() } : item,
          ),
        })),
      removeNote: (id) => set((state) => ({ notes: state.notes.filter((item) => item.id !== id) })),
      addMark: (input) =>
        set((state) => ({
          marks: [...state.marks, { ...input, id: uid(), createdAt: Date.now() }],
        })),
      updateMark: (id, patch) =>
        set((state) => ({
          marks: state.marks.map((item) => (item.id === id ? { ...item, ...patch } : item)),
        })),
      removeMark: (id) => set((state) => ({ marks: state.marks.filter((item) => item.id !== id) })),
      addTask: (input) =>
        set((state) => ({
          tasks: [...state.tasks, { ...input, id: uid(), done: false, createdAt: Date.now() }],
        })),
      toggleTask: (id) =>
        set((state) => ({
          tasks: state.tasks.map((item) => (item.id === id ? { ...item, done: !item.done } : item)),
        })),
      removeTask: (id) => set((state) => ({ tasks: state.tasks.filter((item) => item.id !== id) })),
      addFocus: (input) =>
        set((state) => ({
          focus: [...state.focus, { ...input, id: uid(), createdAt: Date.now() }],
        })),
      removeFocus: (id) => set((state) => ({ focus: state.focus.filter((item) => item.id !== id) })),
      setSettings: (patch) => set((state) => ({ settings: { ...state.settings, ...patch } })),
      dismissDemo: () => set((state) => ({ settings: { ...state.settings, demo: false } })),
      resetAll: () =>
        set((state) => ({
          ...blankData(),
          settings: { ...state.settings, demo: false },
        })),
      loadDemo: () =>
        set((state) => ({
          ...makeSeed(),
          settings: { ...state.settings, demo: true },
        })),
      importRaw: (raw) => {
        try {
          const next = parseBackup(raw);
          set({ ...next.data, settings: next.settings });
          return null;
        } catch (error) {
          return error instanceof Error ? error.message : "Не получилось прочитать файл";
        }
      },
    }),
    {
      name: "sutki-v1",
      skipHydration: true,
      version: 1,
      partialize: (state) => snapshot(state),
    },
  ),
);

if (typeof window !== "undefined") {
  void Promise.resolve(useJournal.persist.rehydrate()).then(() => {
    useJournal.setState({ hydrated: true });
  });
}
