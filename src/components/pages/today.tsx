import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { useState } from "react";
import { GradeDialog, MealDialog, NoteDialog, RestDialog } from "@/components/forms";
import { Button, Panel } from "@/components/ui";
import { formatLong, formatMinutes, greeting, todayKey } from "@/lib/journal/dates";
import { useJournal } from "@/lib/journal/store";
import { dayFeed, formatAverage, overallPercent, subjectRows, type FeedItem } from "@/lib/journal/stats";
import type { RestKind } from "@/lib/journal/types";

export function TodayPage() {
  const data = useJournal();
  const date = todayKey();
  const tasks = data.tasks.filter((task) => task.date === date);
  const openTasks = tasks.filter((task) => !task.done).length;
  const sleep = data.rest.find((item) => item.kind === "sleep" && item.date === date);
  const water = data.water.find((item) => item.date === date)?.glasses ?? 0;
  const rows = subjectRows(data.subjects, data.grades);
  const percent = overallPercent(rows);
  const feed = dayFeed(data, date);
  const [taskTitle, setTaskTitle] = useState("");
  const [restKind, setRestKind] = useState<RestKind | null>(null);
  const [mealOpen, setMealOpen] = useState(false);
  const [gradeOpen, setGradeOpen] = useState(false);
  const [noteOpen, setNoteOpen] = useState(false);

  return (
    <div>
      <p className="text-sm text-muted">{formatLong(date)}</p>
      <h1 className="mt-1 font-display text-4xl text-ink">{greeting(data.settings.name)}</h1>
      <p className="mt-2 max-w-xl text-sm text-muted">Учёба, отдых, еда и дела — в одном дне. Новая запись сразу попадает в календарь.</p>

      {data.settings.demo ? (
        <Panel className="mt-5 bg-accent-soft">
          <p className="text-sm text-ink">Это пример, чтобы было видно, как устроен день. Можно оставить его и править или стереть и начать свой.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button type="button" variant="primary" size="sm" onClick={data.dismissDemo}>
              Оставить
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={data.resetAll}>
              Стереть пример
            </Button>
          </div>
        </Panel>
      ) : null}

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <Stat label="Сон" value={sleep ? formatMinutes(sleep.minutes) : "нет записи"} hint={sleep?.quality ? `качество ${sleep.quality} из 5` : "сегодня"} />
        <Stat label="Вода" value={`${water} из ${data.settings.waterGoal}`} hint="стаканов" />
        <Stat label="Дела" value={tasks.length ? `${tasks.length - openTasks} из ${tasks.length}` : "пусто"} hint="на сегодня" />
      </div>

      <section className="mt-6">
        <div className="mb-2 flex items-baseline justify-between">
          <h2 className="font-display text-2xl">Дела</h2>
          <Link to="/tasks" className="text-sm text-accent">
            Все дела
          </Link>
        </div>
        <Panel>
          <form
            className="flex gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              const title = taskTitle.trim();
              if (!title) return;
              data.addTask({ date, title });
              setTaskTitle("");
            }}
          >
            <input
              value={taskTitle}
              onChange={(event) => setTaskTitle(event.target.value)}
              placeholder="Что сделать сегодня"
              className="h-11 min-w-0 flex-1 rounded-xl border border-line bg-bg px-3 text-sm outline-none focus:border-accent"
            />
            <Button type="submit" variant="soft">
              Добавить
            </Button>
          </form>
          <ul className="mt-2">
            {tasks.length === 0 ? <li className="py-3 text-sm text-muted">На сегодня дел нет.</li> : null}
            {tasks.map((task) => (
              <li key={task.id} className="flex items-center gap-2 border-t border-line">
                <button
                  type="button"
                  className="flex min-h-11 min-w-0 flex-1 items-center gap-3 text-left"
                  onClick={() => data.toggleTask(task.id)}
                >
                  <span className={`flex size-5 items-center justify-center rounded-md border ${task.done ? "border-accent bg-accent text-accent-ink" : "border-line"}`}>
                    {task.done ? "✓" : ""}
                  </span>
                  <span className={task.done ? "text-sm text-muted line-through" : "text-sm"}>{task.title}</span>
                </button>
                <button type="button" className="h-11 px-2 text-sm text-muted" onClick={() => data.removeTask(task.id)}>
                  Убрать
                </button>
              </li>
            ))}
          </ul>
        </Panel>
      </section>

      <section className="mt-6">
        <h2 className="mb-2 font-display text-2xl">Быстрая запись</h2>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="soft" onClick={() => setRestKind("sleep")}>
            + Сон
          </Button>
          <Button type="button" variant="soft" onClick={() => setRestKind("games")}>
            + Игра
          </Button>
          <Button type="button" variant="soft" onClick={() => setRestKind("walks")}>
            + Прогулка
          </Button>
          <Button type="button" variant="soft" onClick={() => setMealOpen(true)}>
            + Еда
          </Button>
          <Button
            type="button"
            variant="soft"
            onClick={() => setGradeOpen(true)}
          >
            + Оценка
          </Button>
          <Button type="button" variant="soft" onClick={() => setNoteOpen(true)}>
            + Заметка
          </Button>
        </div>
      </section>

      {rows.some((row) => row.average != null) ? (
        <section className="mt-6">
          <div className="mb-2 flex items-baseline justify-between">
            <h2 className="font-display text-2xl">Учёба</h2>
            <p className="text-sm text-muted">{percent == null ? "" : `общий ${Math.round(percent)}%`}</p>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {rows
              .filter((row) => row.average != null)
              .map((row) => (
                <Link
                  key={row.subject.id}
                  to="/study/$subjectId"
                  params={{ subjectId: row.subject.id }}
                  className="rounded-2xl border border-line bg-surface px-4 py-3"
                >
                  <p className="truncate text-sm text-muted">{row.subject.name}</p>
                  <p className="font-display text-2xl tabular-nums">
                    {formatAverage(row.average ?? 0)}
                    <span className="ml-1 text-base text-muted">из {row.subject.scale}</span>
                  </p>
                </Link>
              ))}
          </div>
        </section>
      ) : null}

      <section className="mt-6">
        <h2 className="mb-2 font-display text-2xl">Лента дня</h2>
        {feed.length === 0 ? (
          <Panel>
            <p className="text-sm text-muted">Пока пусто. Добавьте сон, еду или оценку — они появятся здесь и в календаре.</p>
          </Panel>
        ) : (
          <ul className="divide-y divide-line rounded-2xl border border-line bg-surface">
            {feed.map((item) => (
              <li key={item.id}>
                <FeedLink item={item}>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-muted">{item.kicker}</p>
                    <p className="truncate text-sm">{item.title}</p>
                  </div>
                  <p className="shrink-0 text-sm tabular-nums text-muted">{item.detail}</p>
                </FeedLink>
              </li>
            ))}
          </ul>
        )}
      </section>

      <RestDialog open={restKind != null} onOpenChange={(open) => !open && setRestKind(null)} kind={restKind ?? "sleep"} defaultDate={date} />
      <MealDialog open={mealOpen} onOpenChange={setMealOpen} defaultDate={date} />
      <GradeDialog open={gradeOpen} onOpenChange={setGradeOpen} defaultDate={date} />
      <NoteDialog open={noteOpen} onOpenChange={setNoteOpen} />
    </div>
  );
}

function FeedLink({ item, children }: { item: FeedItem; children: ReactNode }) {
  const className = "flex items-center gap-3 px-4 py-3";
  if (item.link.to === "/rest/$kind") {
    return (
      <Link to="/rest/$kind" params={item.link.params} className={className}>
        {children}
      </Link>
    );
  }
  if (item.link.to === "/study/$subjectId") {
    return (
      <Link to="/study/$subjectId" params={item.link.params} className={className}>
        {children}
      </Link>
    );
  }
  return (
    <Link to={item.link.to} className={className}>
      {children}
    </Link>
  );
}

function Stat({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <Panel>
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-1 font-display text-2xl tabular-nums">{value}</p>
      <p className="text-xs text-muted">{hint}</p>
    </Panel>
  );
}
