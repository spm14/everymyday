import { Link } from "@tanstack/react-router";
import { addMonths, eachDayOfInterval, endOfMonth, endOfWeek, startOfMonth, startOfWeek } from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useMemo, useState } from "react";
import { MarkDialog, MealDialog, RestDialog } from "@/components/forms";
import { Button, Panel } from "@/components/ui";
import { REST_META } from "@/lib/journal/catalog";
import { formatLong, formatMinutes, formatMonth, todayKey, weekdayNarrow } from "@/lib/journal/dates";
import { useJournal } from "@/lib/journal/store";
import { hasDayActivity } from "@/lib/journal/stats";
import type { DayMark, RestKind } from "@/lib/journal/types";

export function CalendarPage() {
  const data = useJournal();
  const [cursor, setCursor] = useState(() => startOfMonth(new Date()));
  const [selected, setSelected] = useState(todayKey());
  const [mark, setMark] = useState<DayMark | null>(null);
  const [markOpen, setMarkOpen] = useState(false);
  const [restKind, setRestKind] = useState<RestKind | null>(null);
  const [mealOpen, setMealOpen] = useState(false);
  const today = todayKey();

  const days = useMemo(() => {
    const start = startOfWeek(startOfMonth(cursor), { weekStartsOn: 1 });
    const end = endOfWeek(endOfMonth(cursor), { weekStartsOn: 1 });
    return eachDayOfInterval({ start, end });
  }, [cursor]);

  const marks = data.marks.filter((item) => item.date === selected);
  const tasks = data.tasks.filter((item) => item.date === selected);
  const rest = data.rest.filter((item) => item.date === selected);
  const meals = data.meals.filter((item) => item.date === selected);
  const grades = data.grades.filter((item) => item.date === selected);
  const mood = data.moods.find((item) => item.date === selected);
  const weekdays = days.slice(0, 7);

  return (
    <div>
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <p className="text-sm text-muted">Месяц</p>
          <h1 className="font-display text-3xl sm:text-4xl">{formatMonth(cursor)}</h1>
        </div>
        <div className="flex items-center gap-1">
          <button type="button" className="flex size-11 items-center justify-center rounded-full hover:bg-surface-2" aria-label="Предыдущий месяц" onClick={() => setCursor(addMonths(cursor, -1))}>
            <ChevronLeft className="size-5" />
          </button>
          <button type="button" className="h-11 rounded-full px-3 text-sm text-muted hover:bg-surface-2" onClick={() => { setCursor(startOfMonth(new Date())); setSelected(today); }}>
            Сегодня
          </button>
          <button type="button" className="flex size-11 items-center justify-center rounded-full hover:bg-surface-2" aria-label="Следующий месяц" onClick={() => setCursor(addMonths(cursor, 1))}>
            <ChevronRight className="size-5" />
          </button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <Panel className="p-3 sm:p-4">
          <div className="grid grid-cols-7 gap-1">
            {weekdays.map((day) => (
              <p key={day.toISOString()} className="py-1 text-center text-xs text-muted">
                {weekdayNarrow(day)}
              </p>
            ))}
            {days.map((day) => {
              const key = todayKey(day);
              const inMonth = day.getMonth() === cursor.getMonth();
              const marked = data.marks.some((item) => item.date === key);
              const active = hasDayActivity(data, key);
              const isSelected = key === selected;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelected(key)}
                  className={`flex h-12 flex-col items-center justify-center rounded-xl text-sm tabular-nums sm:h-14 ${
                    isSelected ? "bg-accent text-accent-ink" : inMonth ? "text-ink hover:bg-surface-2" : "text-muted"
                  } ${key === today && !isSelected ? "ring-1 ring-accent ring-inset" : ""}`}
                >
                  {day.getDate()}
                  <span className="mt-0.5 flex h-1.5 gap-0.5">
                    {active ? <span className={`size-1.5 rounded-full ${isSelected ? "bg-accent-ink" : "bg-accent"}`} /> : null}
                    {marked ? <span className={`size-1.5 rounded-full ${isSelected ? "bg-accent-ink" : "bg-ink"}`} /> : null}
                  </span>
                </button>
              );
            })}
          </div>
        </Panel>

        <div className="space-y-3">
          <div>
            <h2 className="font-display text-2xl">{formatLong(selected)}</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button type="button" size="sm" onClick={() => { setMark(null); setMarkOpen(true); }}>
                + Пометка
              </Button>
              <Button type="button" size="sm" variant="soft" onClick={() => setRestKind("games")}>
                + Игра
              </Button>
              <Button type="button" size="sm" variant="soft" onClick={() => setMealOpen(true)}>
                + Еда
              </Button>
            </div>
          </div>

          <Panel>
            <h3 className="text-sm text-muted">Пометки</h3>
            {marks.length === 0 ? <p className="mt-2 text-sm text-muted">На этот день пометок нет.</p> : null}
            <ul>
              {marks.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    className="w-full py-2 text-left"
                    onClick={() => {
                      setMark(item);
                      setMarkOpen(true);
                    }}
                  >
                    <p className="text-sm">{item.title}</p>
                    {item.body ? <p className="line-clamp-2 text-xs text-muted">{item.body}</p> : null}
                  </button>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel>
            <h3 className="text-sm text-muted">Дела</h3>
            {tasks.length === 0 ? <p className="mt-2 text-sm text-muted">Дел нет.</p> : null}
            <ul>
              {tasks.map((task) => (
                <li key={task.id}>
                  <button type="button" className="flex min-h-11 w-full items-center gap-3 text-left" onClick={() => data.toggleTask(task.id)}>
                    <span className={`flex size-5 items-center justify-center rounded-md border text-xs ${task.done ? "border-accent bg-accent text-accent-ink" : "border-line"}`}>
                      {task.done ? "✓" : ""}
                    </span>
                    <span className={task.done ? "text-sm text-muted line-through" : "text-sm"}>{task.title}</span>
                  </button>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel>
            <h3 className="text-sm text-muted">Записи</h3>
            {rest.length + meals.length + grades.length === 0 && !mood ? (
              <p className="mt-2 text-sm text-muted">Из других разделов за этот день ничего не пришло.</p>
            ) : (
              <ul className="mt-1 divide-y divide-line">
                {rest.map((item) => (
                  <li key={item.id}>
                    <Link to="/rest/$kind" params={{ kind: item.kind }} className="flex min-h-11 items-center justify-between gap-3 py-2">
                      <span className="text-sm">{REST_META[item.kind].label}{item.title ? ` · ${item.title}` : ""}</span>
                      <span className="text-xs tabular-nums text-muted">{formatMinutes(item.minutes)}</span>
                    </Link>
                  </li>
                ))}
                {meals.map((item) => (
                  <li key={item.id}>
                    <Link to="/food" className="flex min-h-11 items-center justify-between gap-3 py-2">
                      <span className="text-sm capitalize">{item.slot} · {item.title}</span>
                    </Link>
                  </li>
                ))}
                {grades.map((item) => {
                  const subject = data.subjects.find((entry) => entry.id === item.subjectId);
                  return (
                    <li key={item.id}>
                      <Link to="/study/$subjectId" params={{ subjectId: item.subjectId }} className="flex min-h-11 items-center justify-between gap-3 py-2">
                        <span className="truncate text-sm">{subject?.name ?? "Оценка"}</span>
                        <span className="text-sm tabular-nums">{item.value}</span>
                      </Link>
                    </li>
                  );
                })}
                {mood ? (
                  <li>
                    <Link to="/wellbeing" className="flex min-h-11 items-center justify-between py-2 text-sm">
                      <span>Самочувствие</span>
                      <span className="text-muted">{mood.mood}/5</span>
                    </Link>
                  </li>
                ) : null}
              </ul>
            )}
          </Panel>
        </div>
      </div>

      <MarkDialog
        open={markOpen}
        onOpenChange={setMarkOpen}
        initial={mark}
        defaultDate={selected}
      />
      <RestDialog open={restKind != null} onOpenChange={(open) => !open && setRestKind(null)} kind={restKind ?? "games"} defaultDate={selected} />
      <MealDialog open={mealOpen} onOpenChange={setMealOpen} defaultDate={selected} />
    </div>
  );
}
