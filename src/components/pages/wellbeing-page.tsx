import { useMemo, useState } from "react";
import { PageHeader, Panel } from "@/components/ui";
import { controlClass } from "@/components/ui";
import { ENERGY_LABELS, MOOD_LABELS } from "@/lib/journal/catalog";
import { formatShort, lastDays, todayKey } from "@/lib/journal/dates";
import { useJournal } from "@/lib/journal/store";

export function WellbeingPage() {
  const moods = useJournal((state) => state.moods);
  const setMood = useJournal((state) => state.setMood);
  const [date, setDate] = useState(todayKey());
  const days = useMemo(() => lastDays(7).reverse(), []);
  const current = moods.find((item) => item.date === date) ?? {
    date,
    mood: 0,
    energy: 0,
    workoutMin: 0,
    note: "",
  };

  function save(patch: Partial<typeof current>) {
    const next = { ...current, ...patch, date };
    if (next.mood < 1) next.mood = patch.mood && patch.mood > 0 ? patch.mood : current.mood || 3;
    if (next.energy < 1) next.energy = patch.energy && patch.energy > 0 ? patch.energy : current.energy || 3;
    setMood({
      date,
      mood: Math.min(5, Math.max(1, next.mood || 3)),
      energy: Math.min(5, Math.max(1, next.energy || 3)),
      workoutMin: Math.max(0, Math.round(next.workoutMin || 0)),
      note: next.note,
    });
  }

  const history = [...moods].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 14);

  return (
    <div>
      <PageHeader kicker="Как прошёл день" title="Самочувствие" />
      <div className="mb-4 flex gap-2 overflow-x-auto">
        {days.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setDate(item)}
            className={`h-11 shrink-0 rounded-full px-4 text-sm ${item === date ? "bg-accent text-accent-ink" : "bg-surface text-muted"}`}
          >
            {formatShort(item)}
          </button>
        ))}
      </div>
      <div className="grid gap-3 lg:grid-cols-2">
        <Panel>
          <p className="text-sm text-muted">Настроение</p>
          <div className="mt-3 grid grid-cols-5 gap-2">
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                key={value}
                type="button"
                aria-label={MOOD_LABELS[value]}
                onClick={() => save({ mood: value })}
                className={`h-12 rounded-xl border font-display text-lg ${current.mood === value ? "border-accent bg-accent text-accent-ink" : "border-line bg-bg"}`}
              >
                {value}
              </button>
            ))}
          </div>
          <p className="mt-2 text-sm">{current.mood ? MOOD_LABELS[current.mood] : "Выберите отметку"}</p>
        </Panel>
        <Panel>
          <p className="text-sm text-muted">Энергия</p>
          <div className="mt-3 grid grid-cols-5 gap-2">
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                key={value}
                type="button"
                aria-label={ENERGY_LABELS[value]}
                onClick={() => save({ energy: value })}
                className={`h-12 rounded-xl border font-display text-lg ${current.energy === value ? "border-accent bg-accent text-accent-ink" : "border-line bg-bg"}`}
              >
                {value}
              </button>
            ))}
          </div>
          <p className="mt-2 text-sm">{current.energy ? ENERGY_LABELS[current.energy] : "Выберите отметку"}</p>
        </Panel>
      </div>
      <Panel className="mt-3">
        <div className="grid gap-3 sm:grid-cols-[10rem_1fr]">
          <label className="text-sm text-muted">
            Тренировка, мин
            <input
              className={`${controlClass} mt-1.5`}
              inputMode="numeric"
              value={current.workoutMin ? String(current.workoutMin) : ""}
              placeholder="0"
              onChange={(event) => save({ workoutMin: Number(event.target.value.replace(",", ".")) || 0 })}
            />
          </label>
          <label className="text-sm text-muted">
            Заметка
            <input
              className={`${controlClass} mt-1.5`}
              value={current.note}
              placeholder="Что повлияло на день"
              onChange={(event) => save({ note: event.target.value })}
            />
          </label>
        </div>
        <p className="mt-3 text-xs text-muted">Сохраняется сразу для выбранного дня.</p>
      </Panel>
      <h2 className="mt-6 mb-2 font-display text-2xl">Последние дни</h2>
      <ul className="divide-y divide-line rounded-2xl border border-line bg-surface">
        {history.length === 0 ? <li className="px-4 py-4 text-sm text-muted">Отметок ещё нет.</li> : null}
        {history.map((item) => (
          <li key={item.date} className="flex items-center justify-between gap-3 px-4 py-3">
            <div>
              <p className="text-sm">{formatShort(item.date)}</p>
              <p className="text-xs text-muted">
                {MOOD_LABELS[item.mood]} · энергия {item.energy}
                {item.workoutMin ? ` · ${item.workoutMin} мин` : ""}
              </p>
            </div>
            <div className="flex gap-1">
              {Array.from({ length: 5 }, (_, index) => (
                <span key={index} className={`size-2 rounded-full ${index < item.mood ? "bg-accent" : "bg-line"}`} />
              ))}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
