import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { SubjectDialog } from "@/components/forms";
import { Button, EmptyState, PageHeader } from "@/components/ui";
import { useJournal } from "@/lib/journal/store";
import { formatAverage, overallPercent, subjectRows } from "@/lib/journal/stats";

export function StudyPage() {
  const subjects = useJournal((state) => state.subjects);
  const grades = useJournal((state) => state.grades);
  const [open, setOpen] = useState(false);
  const rows = subjectRows(subjects, grades);
  const percent = overallPercent(rows);

  return (
    <div>
      <PageHeader
        kicker="Колледж"
        title="Учёба"
        action={
          <Button type="button" onClick={() => setOpen(true)}>
            + Предмет
          </Button>
        }
      />
      {percent != null ? (
        <p className="mb-4 text-sm text-muted">
          Средний по шкалам предметов: <span className="tabular-nums text-ink">{Math.round(percent)}%</span>. Внутри предмета средний считается с учётом веса оценки.
        </p>
      ) : null}
      {rows.length === 0 ? (
        <EmptyState
          title="Предметов пока нет"
          text="Добавьте дисциплины колледжа. После пар вносите оценки — средний балл посчитается сам."
          action={
            <Button type="button" onClick={() => setOpen(true)}>
              Добавить предмет
            </Button>
          }
        />
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {rows.map((row) => (
            <li key={row.subject.id}>
              <Link to="/study/$subjectId" params={{ subjectId: row.subject.id }} className="block rounded-2xl border border-line bg-surface p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{row.subject.name}</p>
                    <p className="truncate text-sm text-muted">{row.subject.teacher || `шкала до ${row.subject.scale}`}</p>
                  </div>
                  <p className="font-display text-3xl tabular-nums">
                    {row.average == null ? "—" : formatAverage(row.average)}
                  </p>
                </div>
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-surface-2">
                  <div className="h-full rounded-full bg-accent" style={{ width: `${Math.max(4, Math.min(100, row.percent ?? 0))}%` }} />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <SubjectDialog open={open} onOpenChange={setOpen} />
    </div>
  );
}
