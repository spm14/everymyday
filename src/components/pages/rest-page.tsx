import { Link } from "@tanstack/react-router";
import { PageHeader } from "@/components/ui";
import { REST_LIST } from "@/lib/journal/catalog";
import { formatMinutes } from "@/lib/journal/dates";
import { useJournal } from "@/lib/journal/store";
import { weekCompare } from "@/lib/journal/stats";

export function RestPage() {
  const rest = useJournal((state) => state.rest);
  return (
    <div>
      <PageHeader kicker="Время для себя" title="Отдых" />
      <p className="mb-5 max-w-xl text-sm text-muted">
        Сон, игры, прогулки, чтение, кино и хобби. В каждом разделе — история, сравнение недель и кнопка, чтобы добавить сегодняшние часы.
      </p>
      <ul className="grid gap-3 sm:grid-cols-2">
        {REST_LIST.map((meta) => {
          const compare = weekCompare(rest, meta.id);
          const Icon = meta.icon;
          return (
            <li key={meta.id}>
              <Link to="/rest/$kind" params={{ kind: meta.id }} className="flex gap-4 rounded-2xl border border-line bg-surface p-4">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-accent-soft text-accent">
                  <Icon className="size-5" strokeWidth={1.75} />
                </span>
                <span className="min-w-0">
                  <span className="block font-medium">{meta.label}</span>
                  <span className="mt-1 block text-sm text-muted">{meta.hint}</span>
                  <span className="mt-2 block text-sm tabular-nums">Эта неделя: {formatMinutes(compare.thisWeek)}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
