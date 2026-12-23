import { MEAL_SLOTS, type Grade, type JournalData, type MealSlot, type RestEntry, type RestKind, type Subject } from "@/lib/journal/types";
import { REST_META } from "@/lib/journal/catalog";
import { formatMinutes, formatShort, lastDays, todayKey } from "@/lib/journal/dates";

export interface SubjectRow {
  subject: Subject;
  counted: Grade[];
  ignored: number;
  average: number | null;
  percent: number | null;
}

export function weightedAverage(grades: Grade[]): number | null {
  const list = grades.filter((grade) => grade.weight > 0);
  if (!list.length) return null;
  const weight = list.reduce((sum, grade) => sum + grade.weight, 0);
  const total = list.reduce((sum, grade) => sum + grade.value * grade.weight, 0);
  return total / weight;
}

export function subjectRows(subjects: Subject[], grades: Grade[]): SubjectRow[] {
  return subjects.map((subject) => {
    const own = grades.filter((grade) => grade.subjectId === subject.id);
    const counted = own.filter((grade) => grade.value >= 0 && grade.value <= subject.scale);
    const average = weightedAverage(counted);
    return {
      subject,
      counted,
      ignored: own.length - counted.length,
      average,
      percent: average == null ? null : (average / subject.scale) * 100,
    };
  });
}

export function overallPercent(rows: SubjectRow[]): number | null {
  const list = rows.map((row) => row.percent).filter((value): value is number => value != null);
  if (!list.length) return null;
  return list.reduce((sum, value) => sum + value, 0) / list.length;
}

export function formatAverage(value: number): string {
  const rounded = Math.round(value * 10) / 10;
  return rounded.toLocaleString("ru-RU", { maximumFractionDigits: 1 });
}

export interface FeedItem {
  id: string;
  kicker: string;
  title: string;
  detail: string;
  link:
    | { to: "/food" }
    | { to: "/focus" }
    | { to: "/wellbeing" }
    | { to: "/study" }
    | { to: "/rest/$kind"; params: { kind: RestKind } }
    | { to: "/study/$subjectId"; params: { subjectId: string } };
}

export function dayFeed(data: JournalData, date: string): FeedItem[] {
  const items: FeedItem[] = [];
  const meals = data.meals
    .filter((meal) => meal.date === date)
    .sort((a, b) => MEAL_SLOTS.indexOf(a.slot) - MEAL_SLOTS.indexOf(b.slot));
  for (const meal of meals) {
    items.push({
      id: meal.id,
      link: { to: "/food" },
      kicker: cap(meal.slot),
      title: meal.title,
      detail: meal.kcal == null ? "без калорий" : `${meal.kcal} ккал`,
    });
  }
  for (const entry of data.rest.filter((item) => item.date === date)) {
    const meta = REST_META[entry.kind];
    items.push({
      id: entry.id,
      link: { to: "/rest/$kind", params: { kind: entry.kind } },
      kicker: meta.label,
      title: entry.title.trim() || meta.label,
      detail: formatMinutes(entry.minutes),
    });
  }
  for (const grade of data.grades.filter((item) => item.date === date)) {
    const subject = data.subjects.find((item) => item.id === grade.subjectId);
    items.push({
      id: grade.id,
      link: subject ? { to: "/study/$subjectId", params: { subjectId: subject.id } } : { to: "/study" },
      kicker: "Оценка",
      title: subject?.name ?? "Предмет",
      detail: `${formatAverage(grade.value)} · ${grade.kind}`,
    });
  }
  for (const session of data.focus.filter((item) => item.date === date)) {
    items.push({
      id: session.id,
      link: { to: "/focus" },
      kicker: "Фокус",
      title: session.label,
      detail: formatMinutes(session.minutes),
    });
  }
  const mood = data.moods.find((item) => item.date === date);
  if (mood) {
    items.push({
      id: `mood-${date}`,
      link: { to: "/wellbeing" },
      kicker: "Самочувствие",
      title: `Настроение ${mood.mood} из 5`,
      detail: mood.workoutMin > 0 ? `тренировка ${mood.workoutMin} мин` : "без тренировки",
    });
  }
  return items;
}

function cap(slot: MealSlot): string {
  return slot.charAt(0).toUpperCase() + slot.slice(1);
}

export function hasDayActivity(data: JournalData, date: string): boolean {
  return (
    data.rest.some((item) => item.date === date) ||
    data.meals.some((item) => item.date === date) ||
    data.grades.some((item) => item.date === date) ||
    data.focus.some((item) => item.date === date) ||
    data.moods.some((item) => item.date === date) ||
    data.tasks.some((item) => item.date === date) ||
    data.water.some((item) => item.date === date && item.glasses > 0)
  );
}

export function minutesInRange(entries: RestEntry[], kind: RestKind, days: string[]) {
  const set = new Set(days);
  return entries.filter((item) => item.kind === kind && set.has(item.date)).reduce((sum, item) => sum + item.minutes, 0);
}

export function weekCompare(entries: RestEntry[], kind: RestKind) {
  const thisWeek = lastDays(7, new Date());
  const prevAnchor = new Date();
  prevAnchor.setDate(prevAnchor.getDate() - 7);
  const prevWeek = lastDays(7, prevAnchor);
  return {
    thisWeek: minutesInRange(entries, kind, thisWeek),
    prevWeek: minutesInRange(entries, kind, prevWeek),
    today: todayKey(),
  };
}

export function chartPoints(entries: RestEntry[], kind: RestKind, count = 14) {
  return lastDays(count).map((date) => {
    const minutes = entries.filter((item) => item.kind === kind && item.date === date).reduce((sum, item) => sum + item.minutes, 0);
    return {
      date,
      label: String(Number(date.slice(-2))),
      full: formatShort(date),
      hours: Math.round((minutes / 60) * 10) / 10,
      minutes,
    };
  });
}

export function titleBreakdown(entries: JournalData["rest"]) {
  const map = new Map<string, number>();
  for (const entry of entries) {
    const title = entry.title.trim() || "Без названия";
    map.set(title, (map.get(title) ?? 0) + entry.minutes);
  }
  return [...map.entries()]
    .map(([title, minutes]) => ({ title, minutes }))
    .sort((a, b) => b.minutes - a.minutes);
}
