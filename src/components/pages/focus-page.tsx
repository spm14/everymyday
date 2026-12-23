import { useState } from "react";
import { Button, PageHeader, Panel } from "@/components/ui";
import { controlClass } from "@/components/ui";
import { formatClock, formatMinutes, formatShort, todayKey } from "@/lib/journal/dates";
import { useJournal } from "@/lib/journal/store";
import { useTimer } from "@/lib/journal/timer";

const PRESETS = [15, 25, 50];

export function FocusPage() {
  const timer = useTimer();
  const focus = useJournal((state) => state.focus);
  const removeFocus = useJournal((state) => state.removeFocus);
  const [custom, setCustom] = useState("25");
  const today = todayKey();
  const todayMinutes = focus.filter((item) => item.date === today).reduce((sum, item) => sum + item.minutes, 0);
  const progress = timer.duration === 0 ? 0 : 1 - timer.remaining / timer.duration;
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const recent = [...focus].sort((a, b) => b.createdAt - a.createdAt).slice(0, 8);
  const elapsed = Math.round((timer.duration - timer.remaining) / 60);

  return (
    <div>
      <PageHeader kicker="Короткие сессии" title="Фокус" />
      <div className="grid gap-4 lg:grid-cols-[auto_1fr]">
        <Panel className="flex flex-col items-center">
          <div className="relative size-56">
            <svg viewBox="0 0 120 120" className="size-full">
              <circle cx="60" cy="60" r={radius} className="fill-none stroke-line" strokeWidth="6" />
              <circle
                cx="60"
                cy="60"
                r={radius}
                className="fill-none stroke-accent"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={circumference * (1 - progress)}
                transform="rotate(-90 60 60)"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <p className="font-display text-5xl tabular-nums">{formatClock(timer.remaining)}</p>
              <p className="text-sm text-muted">{timer.mode === "focus" ? "Фокус" : "Короткий перерыв"}</p>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {timer.status === "running" ? (
              <Button type="button" onClick={timer.pause}>
                Пауза
              </Button>
            ) : (
              <Button type="button" onClick={timer.start}>
                {timer.status === "paused" ? "Дальше" : "Начать"}
              </Button>
            )}
            <Button type="button" variant="ghost" onClick={timer.reset}>
              Сброс
            </Button>
            {timer.mode === "focus" && timer.status !== "running" && elapsed >= 1 ? (
              <Button type="button" variant="soft" onClick={timer.savePartial}>
                Записать {elapsed} мин
              </Button>
            ) : null}
          </div>
          {timer.justFinished === "focus" ? (
            <p className="mt-3 text-sm text-muted">Сессия записана в сегодняшний день.</p>
          ) : null}
          {timer.justFinished === "break" ? <p className="mt-3 text-sm text-muted">Перерыв закончился.</p> : null}
        </Panel>
        <div className="space-y-3">
          <Panel>
            <p className="text-sm text-muted">Длина фокуса</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {PRESETS.map((minutes) => (
                <button
                  key={minutes}
                  type="button"
                  disabled={timer.status === "running"}
                  onClick={() => timer.setFocusMinutes(minutes)}
                  className={`h-11 rounded-full px-4 text-sm disabled:opacity-50 ${timer.focusMinutes === minutes * 60 && timer.mode === "focus" ? "bg-accent text-accent-ink" : "bg-surface-2 text-ink"}`}
                >
                  {minutes} мин
                </button>
              ))}
            </div>
            <form
              className="mt-3 flex gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                const value = Number(custom.replace(",", "."));
                if (Number.isFinite(value)) timer.setFocusMinutes(value);
              }}
            >
              <input className={controlClass} inputMode="numeric" value={custom} onChange={(event) => setCustom(event.target.value)} aria-label="Свои минуты" />
              <Button type="submit" variant="soft" disabled={timer.status === "running"}>
                Своё
              </Button>
            </form>
          </Panel>
          <Panel>
            <label className="text-sm text-muted" htmlFor="focus-label">
              Над чем работаете
              <input id="focus-label" className={`${controlClass} mt-1.5`} value={timer.label} onChange={(event) => timer.setLabel(event.target.value)} />
            </label>
            <p className="mt-3 text-sm text-muted">Сегодня уже {formatMinutes(todayMinutes)}.</p>
          </Panel>
        </div>
      </div>
      <h2 className="mt-6 mb-2 font-display text-2xl">Сессии</h2>
      <ul className="divide-y divide-line rounded-2xl border border-line bg-surface">
        {recent.length === 0 ? <li className="px-4 py-4 text-sm text-muted">Завершённых сессий пока нет.</li> : null}
        {recent.map((item) => (
          <li key={item.id} className="flex items-center gap-3 px-4 py-3">
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm">{item.label}</p>
              <p className="text-xs text-muted">{formatShort(item.date)}</p>
            </div>
            <p className="text-sm tabular-nums">{formatMinutes(item.minutes)}</p>
            <button type="button" className="h-11 px-2 text-sm text-muted" onClick={() => removeFocus(item.id)}>
              Убрать
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
