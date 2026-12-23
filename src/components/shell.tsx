import { Link, useRouterState } from "@tanstack/react-router";
import {
  Calculator,
  CalendarDays,
  Coffee,
  Ellipsis,
  GraduationCap,
  HeartPulse,
  ListChecks,
  Moon,
  NotebookPen,
  Settings,
  Sun,
  Timer,
  Utensils,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { formatClock } from "@/lib/journal/dates";
import { useJournal } from "@/lib/journal/store";
import { useTimer } from "@/lib/journal/timer";
import { cn } from "@/lib/utils";

const PRIMARY = [
  { to: "/", label: "Сегодня", icon: Sun },
  { to: "/calendar", label: "Календарь", icon: CalendarDays },
  { to: "/study", label: "Учёба", icon: GraduationCap },
  { to: "/rest", label: "Отдых", icon: Coffee },
] as const;

const MORE = [
  { to: "/tasks", label: "Дела", icon: ListChecks },
  { to: "/food", label: "Питание", icon: Utensils },
  { to: "/wellbeing", label: "Самочувствие", icon: HeartPulse },
  { to: "/notes", label: "Заметки", icon: NotebookPen },
  { to: "/focus", label: "Фокус", icon: Timer },
  { to: "/calc", label: "Калькулятор", icon: Calculator },
  { to: "/settings", label: "Настройки", icon: Settings },
] as const;

const SIDE = [...PRIMARY, ...MORE];

type NavTo = (typeof SIDE)[number]["to"];

function ThemeSync() {
  const theme = useJournal((state) => state.settings.theme);
  const accent = useJournal((state) => state.settings.accent);
  const hydrated = useJournal((state) => state.hydrated);

  useEffect(() => {
    if (!hydrated) return;
    const root = document.documentElement;
    const dark =
      theme === "dark" ||
      (theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
    root.classList.toggle("dark", dark);
    root.dataset.accent = accent;
    if (theme !== "system") return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => root.classList.toggle("dark", media.matches);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [accent, hydrated, theme]);

  return null;
}

function ThemeButton() {
  const hydrated = useJournal((state) => state.hydrated);
  const theme = useJournal((state) => state.settings.theme);
  const setSettings = useJournal((state) => state.setSettings);
  if (!hydrated) return <span className="size-11" />;
  const dark =
    theme === "dark" ||
    (theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  return (
    <button
      type="button"
      className="flex size-11 items-center justify-center rounded-full text-ink hover:bg-surface-2"
      aria-label={dark ? "Включить светлую тему" : "Включить тёмную тему"}
      onClick={() => setSettings({ theme: dark ? "light" : "dark" })}
    >
      {dark ? <Sun className="size-5" /> : <Moon className="size-5" />}
    </button>
  );
}

function SideLink({
  to,
  label,
  icon: Icon,
  onClick,
}: {
  to: NavTo;
  label: string;
  icon: LucideIcon;
  onClick?: () => void;
}) {
  const remaining = useTimer((state) => (state.status === "running" ? state.remaining : null));
  const mode = useTimer((state) => state.mode);
  return (
    <Link
      to={to}
      onClick={onClick}
      activeOptions={{ exact: to === "/" }}
      className="flex h-11 items-center gap-3 rounded-xl px-3 text-sm"
      activeProps={{ className: "bg-accent-soft text-ink" }}
      inactiveProps={{ className: "text-muted hover:bg-surface-2 hover:text-ink" }}
    >
      <Icon className="size-5 shrink-0" strokeWidth={1.75} />
      <span className="truncate">{label}</span>
      {to === "/focus" && remaining != null ? (
        <span className="ml-auto text-xs tabular-nums text-accent">
          {mode === "break" ? "пауза " : ""}
          {formatClock(remaining)}
        </span>
      ) : null}
    </Link>
  );
}

function JournalGate({ children }: { children: ReactNode }) {
  const hydrated = useJournal((state) => state.hydrated);
  if (!hydrated) {
    return (
      <div className="space-y-4" aria-hidden="true">
        <div className="h-10 w-48 rounded-xl bg-surface-2" />
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="h-24 rounded-2xl bg-surface" />
          <div className="h-24 rounded-2xl bg-surface" />
          <div className="h-24 rounded-2xl bg-surface" />
        </div>
        <div className="h-56 rounded-2xl bg-surface" />
      </div>
    );
  }
  return children;
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const [more, setMore] = useState(false);

  useEffect(() => {
    setMore(false);
  }, [pathname]);

  const moreActive = MORE.some((item) => pathname === item.to || pathname.startsWith(`${item.to}/`));

  return (
    <div className="min-h-screen bg-bg text-ink md:flex">
      <ThemeSync />
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-surface focus:px-4 focus:py-2"
      >
        К содержанию
      </a>
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-line bg-surface md:flex">
        <div className="flex items-start justify-between px-4 pt-6 pb-4">
          <div>
            <p className="font-display text-3xl text-ink">Сутки</p>
            <p className="text-sm text-muted">Ежедневник</p>
          </div>
          <ThemeButton />
        </div>
        <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-3 pb-4">
          {SIDE.map((item) => (
            <SideLink key={item.to} {...item} />
          ))}
        </nav>
        <p className="px-4 pb-5 text-xs text-muted">Записи хранятся только на этом устройстве.</p>
      </aside>
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-bg px-4 py-2 md:hidden">
          <p className="font-display text-2xl">Сутки</p>
          <ThemeButton />
        </header>
        <main id="content" className="mx-auto w-full max-w-5xl px-4 py-5 pb-28 md:px-8 md:py-8 md:pb-10">
          <JournalGate>
            <div key={pathname} className="rise">
              {children}
            </div>
          </JournalGate>
        </main>
      </div>
      <nav className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface md:hidden">
        <div className="grid grid-cols-5">
          {PRIMARY.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              activeOptions={{ exact: item.to === "/" }}
              className="flex h-16 flex-col items-center justify-center gap-1 text-xs"
              activeProps={{ className: "text-accent" }}
              inactiveProps={{ className: "text-muted" }}
            >
              <item.icon className="size-5" strokeWidth={1.75} />
              {item.label}
            </Link>
          ))}
          <button
            type="button"
            className={cn(
              "flex h-16 flex-col items-center justify-center gap-1 text-xs",
              moreActive || more ? "text-accent" : "text-muted",
            )}
            onClick={() => setMore(true)}
          >
            <Ellipsis className="size-5" strokeWidth={1.75} />
            Ещё
          </button>
        </div>
      </nav>
      {more ? (
        <div className="fixed inset-0 z-50 md:hidden">
          <button type="button" className="scrim absolute inset-0" aria-label="Закрыть меню" onClick={() => setMore(false)} />
          <div className="absolute inset-x-0 bottom-0 rounded-t-3xl border border-line bg-surface p-3 pb-6">
            <p className="px-3 py-2 text-sm text-muted">Ещё разделы</p>
            {MORE.map((item) => (
              <SideLink key={item.to} {...item} onClick={() => setMore(false)} />
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
