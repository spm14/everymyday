import { useMemo, useState } from "react";
import { Button, EmptyState, PageHeader, Panel } from "@/components/ui";
import { controlClass } from "@/components/ui";
import { formatShort, todayKey } from "@/lib/journal/dates";
import { useJournal } from "@/lib/journal/store";

type Filter = "open" | "today" | "done";

export function TasksPage() {
  const tasks = useJournal((state) => state.tasks);
  const addTask = useJournal((state) => state.addTask);
  const toggleTask = useJournal((state) => state.toggleTask);
  const removeTask = useJournal((state) => state.removeTask);
  const [filter, setFilter] = useState<Filter>("open");
  const [title, setTitle] = useState("");
  const [date, setDate] = useState(todayKey());
  const today = todayKey();

  const visible = useMemo(() => {
    const list = tasks.filter((task) => {
      if (filter === "done") return task.done;
      if (filter === "today") return task.date === today && !task.done;
      return !task.done;
    });
    return [...list].sort((a, b) => a.date.localeCompare(b.date) || a.createdAt - b.createdAt);
  }, [filter, tasks, today]);

  return (
    <div>
      <PageHeader kicker="Список" title="Дела" />
      <Panel>
        <form
          className="grid gap-2 sm:grid-cols-[1fr_11rem_auto]"
          onSubmit={(event) => {
            event.preventDefault();
            if (!title.trim()) return;
            addTask({ title: title.trim(), date });
            setTitle("");
          }}
        >
          <input className={controlClass} placeholder="Новое дело" value={title} onChange={(event) => setTitle(event.target.value)} />
          <input className={controlClass} type="date" value={date} onChange={(event) => setDate(event.target.value)} />
          <Button type="submit">Добавить</Button>
        </form>
      </Panel>
      <div className="mt-4 flex gap-2">
        {(
          [
            ["open", "Открытые"],
            ["today", "Сегодня"],
            ["done", "Готовые"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            className={`h-11 rounded-full px-4 text-sm ${filter === id ? "bg-accent text-accent-ink" : "bg-surface text-muted"}`}
            onClick={() => setFilter(id)}
          >
            {label}
          </button>
        ))}
      </div>
      {visible.length === 0 ? (
        <div className="mt-4">
          <EmptyState title="Список пуст" text="Добавьте дело на конкретный день — оно появится и в календаре." />
        </div>
      ) : (
        <ul className="mt-4 divide-y divide-line rounded-2xl border border-line bg-surface">
          {visible.map((task) => {
            const overdue = !task.done && task.date < today;
            return (
              <li key={task.id} className="flex items-center gap-2 px-3">
                <button type="button" className="flex min-h-11 min-w-0 flex-1 items-center gap-3 text-left" onClick={() => toggleTask(task.id)}>
                  <span className={`flex size-5 shrink-0 items-center justify-center rounded-md border ${task.done ? "border-accent bg-accent text-accent-ink" : "border-line"}`}>
                    {task.done ? "✓" : ""}
                  </span>
                  <span className="min-w-0">
                    <span className={`block truncate text-sm ${task.done ? "text-muted line-through" : ""}`}>{task.title}</span>
                    <span className={`text-xs ${overdue ? "text-accent" : "text-muted"}`}>
                      {formatShort(task.date)}
                      {overdue ? " · просрочено" : ""}
                    </span>
                  </span>
                </button>
                <button type="button" className="h-11 px-2 text-sm text-muted" onClick={() => removeTask(task.id)}>
                  Убрать
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
