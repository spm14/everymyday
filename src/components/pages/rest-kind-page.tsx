import { Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { HoursChart } from "@/components/charts";
import { RestDialog } from "@/components/forms";
import { Button, EmptyState, Panel } from "@/components/ui";
import { REST_META, isRestKind } from "@/lib/journal/catalog";
import { formatMinutes, formatShort } from "@/lib/journal/dates";
import { useJournal } from "@/lib/journal/store";
import { chartPoints, titleBreakdown, weekCompare } from "@/lib/journal/stats";
import type { RestEntry } from "@/lib/journal/types";

export function RestKindPage({ kind }: { kind: string }) {
  const rest = useJournal((state) => state.rest);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<RestEntry | null>(null);

  if (!isRestKind(kind)) {
    return (
      <EmptyState
        title="Такого раздела нет"
        text="Выберите сон, игры, прогулки, чтение, кино или хобби."
        action={
          <Link to="/rest" className="inline-flex h-11 items-center rounded-full bg-accent px-4 text-sm text-accent-ink">
            К отдыху
          </Link>
        }
      />
    );
  }

  const meta = REST_META[kind];
  const entries = useMemo(
    () => rest.filter((item) => item.kind === kind).sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt),
    [kind, rest],
  );
  const compare = weekCompare(rest, kind);
  const points = chartPoints(rest, kind);
  const groups = titleBreakdown(entries);
  const total = entries.reduce((sum, item) => sum + item.minutes, 0);
  const qualities = entries.map((item) => item.quality).filter((value): value is number => value != null);
  const qualityAvg = qualities.length ? qualities.reduce((sum, value) => sum + value, 0) / qualities.length : null;
  const loggedNights = entries.length;
  const avg = loggedNights ? total / loggedNights : 0;
  const delta = compare.thisWeek - compare.prevWeek;
  const hasChart = points.some((point) => point.minutes > 0);

  return (
    <div>
      <Link to="/rest" className="text-sm text-muted">
        Весь отдых
      </Link>
      <div className="mt-2 flex items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl">{meta.label}</h1>
          <p className="mt-1 text-sm text-muted">{meta.hint}</p>
        </div>
        <Button type="button" onClick={() => { setEditing(null); setOpen(true); }}>
          + Запись
        </Button>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <Panel>
          <p className="text-sm text-muted">Всего</p>
          <p className="font-display text-2xl tabular-nums">{formatMinutes(total)}</p>
        </Panel>
        <Panel>
          <p className="text-sm text-muted">Эта неделя</p>
          <p className="font-display text-2xl tabular-nums">{formatMinutes(compare.thisWeek)}</p>
          <p className="text-xs text-muted">
            {delta === 0 ? "как прошлая" : delta > 0 ? `на ${formatMinutes(delta)} больше` : `на ${formatMinutes(Math.abs(delta))} меньше`}
          </p>
        </Panel>
        <Panel>
          <p className="text-sm text-muted">{kind === "sleep" ? "Средняя ночь" : "В среднем за запись"}</p>
          <p className="font-display text-2xl tabular-nums">{loggedNights ? formatMinutes(avg) : "—"}</p>
          {qualityAvg != null ? <p className="text-xs text-muted">качество {qualityAvg.toLocaleString("ru-RU", { maximumFractionDigits: 1 })} из 5</p> : null}
        </Panel>
      </div>

      <Panel className="mt-4">
        <h2 className="mb-2 font-display text-xl">14 дней</h2>
        {hasChart ? <HoursChart points={points} /> : <p className="text-sm text-muted">График появится после первой записи.</p>}
      </Panel>

      {kind !== "sleep" && groups.length > 0 ? (
        <Panel className="mt-4">
          <h2 className="font-display text-xl">{kind === "games" ? "По играм" : "По названиям"}</h2>
          <ul className="mt-3 space-y-3">
            {groups.map((group) => (
              <li key={group.title}>
                <div className="mb-1 flex justify-between gap-3 text-sm">
                  <span className="truncate">{group.title}</span>
                  <span className="tabular-nums text-muted">{formatMinutes(group.minutes)}</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-surface-2">
                  <div className="h-full rounded-full bg-accent" style={{ width: `${Math.max(6, (group.minutes / (groups[0]?.minutes || 1)) * 100)}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </Panel>
      ) : null}

      <h2 className="mt-6 mb-2 font-display text-xl">История</h2>
      {entries.length === 0 ? (
        <EmptyState title="Пока пусто" text="Нажмите «+ Запись», укажите часы и, если нужно, название. День отметится в календаре." />
      ) : (
        <ul className="divide-y divide-line rounded-2xl border border-line bg-surface">
          {entries.map((entry) => (
            <li key={entry.id}>
              <button
                type="button"
                className="flex w-full items-center gap-3 px-4 py-3 text-left"
                onClick={() => {
                  setEditing(entry);
                  setOpen(true);
                }}
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm">{entry.title.trim() || meta.label}</span>
                  <span className="block text-xs text-muted">
                    {formatShort(entry.date)}
                    {entry.note ? ` · ${entry.note}` : ""}
                  </span>
                </span>
                <span className="tabular-nums text-sm">{formatMinutes(entry.minutes)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <RestDialog open={open} onOpenChange={setOpen} kind={kind} initial={editing} />
    </div>
  );
}
