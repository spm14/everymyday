import { format } from "date-fns";
import { ru } from "date-fns/locale";

export function todayKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function parseDay(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1);
}

export function shiftDay(iso: string, days: number): string {
  const date = parseDay(iso);
  date.setDate(date.getDate() + days);
  return todayKey(date);
}

export function lastDays(count: number, anchor = new Date()): string[] {
  const days: string[] = [];
  for (let i = count - 1; i >= 0; i -= 1) {
    const date = new Date(anchor);
    date.setDate(anchor.getDate() - i);
    days.push(todayKey(date));
  }
  return days;
}

export function startOfWeekKey(anchor = new Date()): string {
  const date = new Date(anchor);
  const day = date.getDay();
  const diff = day === 0 ? 6 : day - 1;
  date.setDate(date.getDate() - diff);
  return todayKey(date);
}

export function formatLong(iso: string): string {
  return format(parseDay(iso), "EEEE, d MMMM", { locale: ru });
}

export function formatShort(iso: string): string {
  return format(parseDay(iso), "d MMM", { locale: ru });
}

export function formatMonth(date: Date): string {
  const label = format(date, "LLLL yyyy", { locale: ru });
  return label.charAt(0).toUpperCase() + label.slice(1);
}

export function weekdayNarrow(date: Date): string {
  return format(date, "EEEEEE", { locale: ru });
}

export function formatMinutes(minutes: number): string {
  const total = Math.max(0, Math.round(minutes));
  const hours = Math.floor(total / 60);
  const rest = total % 60;
  if (hours <= 0) return `${rest} мин`;
  if (rest === 0) return `${hours} ч`;
  return `${hours} ч ${rest} мин`;
}

export function hoursInput(minutes: number): string {
  const hours = Math.round((minutes / 60) * 100) / 100;
  return String(hours).replace(".", ",");
}

export function parseHours(raw: string): number | null {
  const value = Number(raw.replace(",", ".").trim());
  if (!Number.isFinite(value) || value <= 0 || value > 24) return null;
  return Math.round(value * 60);
}

export function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export function greeting(name: string, date = new Date()): string {
  const hour = date.getHours();
  const part =
    hour < 5 ? "Доброй ночи" : hour < 12 ? "Доброе утро" : hour < 18 ? "Добрый день" : "Добрый вечер";
  const trimmed = name.trim();
  return trimmed ? `${part}, ${trimmed}` : part;
}
