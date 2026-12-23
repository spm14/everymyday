import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { GradesChart, type GradePoint } from "@/components/charts";
import { GradeDialog, SubjectDialog } from "@/components/forms";
import { Button, EmptyState } from "@/components/ui";
import { formatShort } from "@/lib/journal/dates";
import { useJournal } from "@/lib/journal/store";
import { formatAverage, subjectRows } from "@/lib/journal/stats";
import type { Grade } from "@/lib/journal/types";

export function SubjectPage({ subjectId }: { subjectId: string }) {
  const subjects = useJournal((state) => state.subjects);
  const grades = useJournal((state) => state.grades);
  const subject = subjects.find((item) => item.id === subjectId);
  const [editing, setEditing] = useState(false);
  const [gradeOpen, setGradeOpen] = useState(false);
  const [grade, setGrade] = useState<Grade | null>(null);

  if (!subject) {
    return (
      <EmptyState
        title="Предмет не найден"
        text="Возможно, он был удалён."
        action={
          <Link to="/study" className="inline-flex h-11 items-center rounded-full bg-accent px-4 text-sm text-accent-ink">
            Ко всем предметам
          </Link>
        }
      />
    );
  }

  const row = subjectRows([subject], grades)[0];
  const list = [...grades.filter((item) => item.subjectId === subject.id)].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt);
  const points: GradePoint[] = [...list].reverse().map((item) => ({
    label: formatShort(item.date),
    full: `${formatShort(item.date)} · ${item.kind}`,
    value: item.value,
  }));

  return (
    <div>
      <Link to="/study" className="text-sm text-muted">
        Все предметы
      </Link>
      <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl">{subject.name}</h1>
          <p className="mt-1 text-sm text-muted">
            {subject.teacher || "Без преподавателя"} · шкала до {subject.scale}
          </p>
        </div>
        <div className="flex gap-2">
          <Button type="button" variant="ghost" onClick={() => setEditing(true)}>
            Изменить
          </Button>
          <Button type="button" onClick={() => { setGrade(null); setGradeOpen(true); }}>
            + Оценка
          </Button>
        </div>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-[12rem_1fr]">
        <div className="rounded-2xl border border-line bg-surface p-4">
          <p className="text-sm text-muted">Средний балл</p>
          <p className="font-display text-5xl tabular-nums">{row?.average == null ? "—" : formatAverage(row.average)}</p>
          <p className="text-sm text-muted">{row?.counted.length ?? 0} оценок в расчёте</p>
          {row && row.ignored > 0 ? <p className="mt-2 text-xs text-accent">{row.ignored} вне шкалы и не входят в средний</p> : null}
        </div>
        <div className="rounded-2xl border border-line bg-surface p-4">
          {points.length ? <GradesChart points={points} scale={subject.scale} /> : <p className="text-sm text-muted">График появится после первой оценки.</p>}
        </div>
      </div>

      {list.length === 0 ? (
        <div className="mt-4">
          <EmptyState title="Оценок нет" text="Внесите балл после пары, контрольной или домашнего задания." />
        </div>
      ) : (
        <ul className="mt-4 divide-y divide-line rounded-2xl border border-line bg-surface">
          {list.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                className="flex w-full items-center gap-3 px-4 py-3 text-left"
                onClick={() => {
                  setGrade(item);
                  setGradeOpen(true);
                }}
              >
                <span className="w-14 font-display text-2xl tabular-nums">{formatAverage(item.value)}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm">{item.kind}</span>
                  <span className="block truncate text-xs text-muted">
                    {formatShort(item.date)} · вес {item.weight}
                    {item.note ? ` · ${item.note}` : ""}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <SubjectDialog open={editing} onOpenChange={setEditing} initial={subject} />
      <GradeDialog open={gradeOpen} onOpenChange={setGradeOpen} subjectId={subject.id} initial={grade} />
    </div>
  );
}
