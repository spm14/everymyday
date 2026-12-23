import { useState } from "react";
import { REST_META } from "@/lib/journal/catalog";
import { hoursInput, parseHours, todayKey } from "@/lib/journal/dates";
import { useJournal } from "@/lib/journal/store";
import {
  GRADE_KINDS,
  GRADE_WEIGHT,
  MEAL_SLOTS,
  SCALES,
  type DayMark,
  type Grade,
  type GradeKind,
  type Meal,
  type MealSlot,
  type Note,
  type RestEntry,
  type RestKind,
  type Scale,
  type Subject,
} from "@/lib/journal/types";
import { Button, Field, Modal, areaClass, controlClass } from "@/components/ui";

function FormActions({
  submit,
  canDelete,
  onDelete,
}: {
  submit: string;
  canDelete?: boolean;
  onDelete?: () => void;
}) {
  const [confirm, setConfirm] = useState(false);
  return (
    <div className="flex flex-wrap items-center gap-2 pt-2">
      <Button type="submit">{submit}</Button>
      {canDelete && !confirm ? (
        <Button type="button" variant="quiet" onClick={() => setConfirm(true)}>
          Удалить
        </Button>
      ) : null}
      {confirm ? (
        <>
          <span className="text-sm text-muted">Удалить безвозвратно?</span>
          <Button type="button" variant="soft" onClick={onDelete}>
            Да, удалить
          </Button>
          <Button type="button" variant="quiet" onClick={() => setConfirm(false)}>
            Нет
          </Button>
        </>
      ) : null}
    </div>
  );
}

export function RestDialog({
  open,
  onOpenChange,
  kind,
  initial,
  defaultDate,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  kind: RestKind;
  initial?: RestEntry | null;
  defaultDate?: string;
}) {
  const meta = REST_META[kind];
  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={initial ? `Изменить: ${meta.label.toLowerCase()}` : meta.label}
      description={meta.hint}
    >
      {open ? (
        <RestForm
          key={initial?.id ?? `new-${kind}-${defaultDate ?? ""}`}
          kind={kind}
          initial={initial}
          defaultDate={defaultDate}
          onClose={() => onOpenChange(false)}
        />
      ) : null}
    </Modal>
  );
}

function RestForm({
  kind,
  initial,
  defaultDate,
  onClose,
}: {
  kind: RestKind;
  initial?: RestEntry | null;
  defaultDate?: string;
  onClose: () => void;
}) {
  const meta = REST_META[kind];
  const addRest = useJournal((state) => state.addRest);
  const updateRest = useJournal((state) => state.updateRest);
  const removeRest = useJournal((state) => state.removeRest);
  const [date, setDate] = useState(initial?.date ?? defaultDate ?? todayKey());
  const [hours, setHours] = useState(initial ? hoursInput(initial.minutes) : "");
  const [title, setTitle] = useState(initial?.title ?? "");
  const [note, setNote] = useState(initial?.note ?? "");
  const [quality, setQuality] = useState<number | null>(initial?.quality ?? null);
  const [error, setError] = useState("");

  return (
    <form
      className="space-y-3"
      onSubmit={(event) => {
        event.preventDefault();
        const minutes = parseHours(hours);
        if (minutes == null) {
          setError("Укажите время от 0,25 до 24 часов");
          return;
        }
        if (meta.titleRequired && !title.trim()) {
          setError("Добавьте название");
          return;
        }
        const payload = {
          kind,
          date,
          minutes,
          title: title.trim(),
          note: note.trim(),
          quality: kind === "sleep" ? quality : null,
        };
        if (initial) updateRest(initial.id, payload);
        else addRest(payload);
        onClose();
      }}
    >
      <Field label="Дата" htmlFor="rest-date">
        <input id="rest-date" type="date" className={controlClass} value={date} onChange={(event) => setDate(event.target.value)} required />
      </Field>
      <Field label="Часы" htmlFor="rest-hours">
        <input
          id="rest-hours"
          inputMode="decimal"
          className={controlClass}
          placeholder="Например, 4 или 1,5"
          value={hours}
          onChange={(event) => setHours(event.target.value)}
          required
        />
      </Field>
      <Field label={meta.titleLabel} htmlFor="rest-title">
        <input
          id="rest-title"
          className={controlClass}
          placeholder={meta.titlePlaceholder}
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          required={meta.titleRequired}
        />
      </Field>
      {kind === "sleep" ? (
        <fieldset>
          <legend className="mb-1.5 text-sm text-muted">Качество сна</legend>
          <div className="grid grid-cols-5 gap-2">
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                key={value}
                type="button"
                className={`h-11 rounded-xl border text-sm ${quality === value ? "border-accent bg-accent text-accent-ink" : "border-line bg-bg text-ink"}`}
                onClick={() => setQuality(quality === value ? null : value)}
              >
                {value}
              </button>
            ))}
          </div>
        </fieldset>
      ) : null}
      <Field label="Заметка" htmlFor="rest-note">
        <textarea id="rest-note" className={areaClass} value={note} onChange={(event) => setNote(event.target.value)} />
      </Field>
      {error ? <p className="text-sm text-accent">{error}</p> : null}
      <FormActions
        submit="Сохранить"
        canDelete={Boolean(initial)}
        onDelete={() => {
          if (initial) removeRest(initial.id);
          onClose();
        }}
      />
    </form>
  );
}

export function SubjectDialog({
  open,
  onOpenChange,
  initial,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initial?: Subject | null;
}) {
  return (
    <Modal open={open} onOpenChange={onOpenChange} title={initial ? "Предмет" : "Новый предмет"} description="Дисциплина колледжа и шкала оценок.">
      {open ? (
        <SubjectForm key={initial?.id ?? "new-subject"} initial={initial} onClose={() => onOpenChange(false)} />
      ) : null}
    </Modal>
  );
}

function SubjectForm({ initial, onClose }: { initial?: Subject | null; onClose: () => void }) {
  const addSubject = useJournal((state) => state.addSubject);
  const updateSubject = useJournal((state) => state.updateSubject);
  const removeSubject = useJournal((state) => state.removeSubject);
  const [name, setName] = useState(initial?.name ?? "");
  const [teacher, setTeacher] = useState(initial?.teacher ?? "");
  const [scale, setScale] = useState<Scale>(initial?.scale ?? 5);
  const [error, setError] = useState("");

  return (
    <form
      className="space-y-3"
      onSubmit={(event) => {
        event.preventDefault();
        if (!name.trim()) {
          setError("Введите название дисциплины");
          return;
        }
        const payload = { name: name.trim(), teacher: teacher.trim(), scale };
        if (initial) updateSubject(initial.id, payload);
        else addSubject(payload);
        onClose();
      }}
    >
      <Field label="Название" htmlFor="subject-name">
        <input id="subject-name" className={controlClass} value={name} onChange={(event) => setName(event.target.value)} required />
      </Field>
      <Field label="Преподаватель" htmlFor="subject-teacher">
        <input id="subject-teacher" className={controlClass} value={teacher} onChange={(event) => setTeacher(event.target.value)} />
      </Field>
      <Field label="Шкала" htmlFor="subject-scale">
        <select
          id="subject-scale"
          className={controlClass}
          value={scale}
          onChange={(event) => setScale(Number(event.target.value) as Scale)}
        >
          {SCALES.map((value) => (
            <option key={value} value={value}>
              до {value}
            </option>
          ))}
        </select>
      </Field>
      {error ? <p className="text-sm text-accent">{error}</p> : null}
      <FormActions
        submit="Сохранить"
        canDelete={Boolean(initial)}
        onDelete={() => {
          if (initial) removeSubject(initial.id);
          onClose();
        }}
      />
    </form>
  );
}

export function GradeDialog({
  open,
  onOpenChange,
  subjectId,
  initial,
  defaultDate,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  subjectId?: string;
  initial?: Grade | null;
  defaultDate?: string;
}) {
  return (
    <Modal open={open} onOpenChange={onOpenChange} title={initial ? "Оценка" : "Новая оценка"}>
      {open ? (
        <GradeForm
          key={initial?.id ?? `grade-${subjectId ?? "any"}`}
          subjectId={subjectId}
          initial={initial}
          defaultDate={defaultDate}
          onClose={() => onOpenChange(false)}
        />
      ) : null}
    </Modal>
  );
}

function GradeForm({
  subjectId,
  initial,
  defaultDate,
  onClose,
}: {
  subjectId?: string;
  initial?: Grade | null;
  defaultDate?: string;
  onClose: () => void;
}) {
  const subjects = useJournal((state) => state.subjects);
  const addGrade = useJournal((state) => state.addGrade);
  const updateGrade = useJournal((state) => state.updateGrade);
  const removeGrade = useJournal((state) => state.removeGrade);
  const [chosen, setChosen] = useState(initial?.subjectId ?? subjectId ?? subjects[0]?.id ?? "");
  const [kind, setKind] = useState<GradeKind>(initial?.kind ?? "урок");
  const [value, setValue] = useState(initial ? String(initial.value).replace(".", ",") : "");
  const [weight, setWeight] = useState(initial ? String(initial.weight).replace(".", ",") : String(GRADE_WEIGHT["урок"]));
  const [date, setDate] = useState(initial?.date ?? defaultDate ?? todayKey());
  const [note, setNote] = useState(initial?.note ?? "");
  const [error, setError] = useState("");
  const subject = subjects.find((item) => item.id === chosen);

  return (
    <form
      className="space-y-3"
      onSubmit={(event) => {
        event.preventDefault();
        if (!subject) {
          setError("Сначала добавьте предмет");
          return;
        }
        const parsed = Number(value.replace(",", "."));
        const parsedWeight = Number(weight.replace(",", "."));
        if (!Number.isFinite(parsed) || parsed < 0 || parsed > subject.scale) {
          setError(`Оценка должна быть от 0 до ${subject.scale}`);
          return;
        }
        if (!Number.isFinite(parsedWeight) || parsedWeight <= 0 || parsedWeight > 5) {
          setError("Вес от 0,5 до 5");
          return;
        }
        const payload = {
          subjectId: subject.id,
          value: parsed,
          weight: parsedWeight,
          date,
          kind,
          note: note.trim(),
        };
        if (initial) updateGrade(initial.id, payload);
        else addGrade(payload);
        onClose();
      }}
    >
      {subjects.length === 0 ? <p className="text-sm text-muted">Сначала добавьте учебную дисциплину.</p> : null}
      {!subjectId && !initial ? (
        <Field label="Предмет" htmlFor="grade-subject">
          <select id="grade-subject" className={controlClass} value={chosen} onChange={(event) => setChosen(event.target.value)}>
            {subjects.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </Field>
      ) : (
        <p className="text-sm text-muted">{subject?.name}</p>
      )}
      <div className="grid grid-cols-2 gap-3">
        <Field label={subject ? `Оценка из ${subject.scale}` : "Оценка"} htmlFor="grade-value">
          <input id="grade-value" inputMode="decimal" className={controlClass} value={value} onChange={(event) => setValue(event.target.value)} required />
        </Field>
        <Field label="Вес" htmlFor="grade-weight">
          <input id="grade-weight" inputMode="decimal" className={controlClass} value={weight} onChange={(event) => setWeight(event.target.value)} required />
        </Field>
      </div>
      <Field label="Тип" htmlFor="grade-kind">
        <select
          id="grade-kind"
          className={controlClass}
          value={kind}
          onChange={(event) => {
            const next = event.target.value as GradeKind;
            setKind(next);
            if (!initial) setWeight(String(GRADE_WEIGHT[next]));
          }}
        >
          {GRADE_KINDS.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Дата" htmlFor="grade-date">
        <input id="grade-date" type="date" className={controlClass} value={date} onChange={(event) => setDate(event.target.value)} required />
      </Field>
      <Field label="Комментарий" htmlFor="grade-note">
        <input id="grade-note" className={controlClass} value={note} onChange={(event) => setNote(event.target.value)} />
      </Field>
      {error ? <p className="text-sm text-accent">{error}</p> : null}
      <FormActions
        submit="Сохранить"
        canDelete={Boolean(initial)}
        onDelete={() => {
          if (initial) removeGrade(initial.id);
          onClose();
        }}
      />
    </form>
  );
}

export function MealDialog({
  open,
  onOpenChange,
  initial,
  defaultDate,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initial?: Meal | null;
  defaultDate?: string;
}) {
  return (
    <Modal open={open} onOpenChange={onOpenChange} title={initial ? "Приём пищи" : "Что ели"} description="Калории можно не указывать.">
      {open ? (
        <MealForm key={initial?.id ?? "new-meal"} initial={initial} defaultDate={defaultDate} onClose={() => onOpenChange(false)} />
      ) : null}
    </Modal>
  );
}

function MealForm({
  initial,
  defaultDate,
  onClose,
}: {
  initial?: Meal | null;
  defaultDate?: string;
  onClose: () => void;
}) {
  const addMeal = useJournal((state) => state.addMeal);
  const updateMeal = useJournal((state) => state.updateMeal);
  const removeMeal = useJournal((state) => state.removeMeal);
  const [date, setDate] = useState(initial?.date ?? defaultDate ?? todayKey());
  const [slot, setSlot] = useState<MealSlot>(initial?.slot ?? "обед");
  const [title, setTitle] = useState(initial?.title ?? "");
  const [kcal, setKcal] = useState(initial?.kcal == null ? "" : String(initial.kcal));
  const [note, setNote] = useState(initial?.note ?? "");
  const [error, setError] = useState("");

  return (
    <form
      className="space-y-3"
      onSubmit={(event) => {
        event.preventDefault();
        if (!title.trim()) {
          setError("Напишите, что ели");
          return;
        }
        let parsed: number | null = null;
        if (kcal.trim()) {
          parsed = Number(kcal.replace(",", "."));
          if (!Number.isFinite(parsed) || parsed < 0 || parsed > 8000) {
            setError("Калории выглядят неверно");
            return;
          }
        }
        const payload = { date, slot, title: title.trim(), kcal: parsed, note: note.trim() };
        if (initial) updateMeal(initial.id, payload);
        else addMeal(payload);
        onClose();
      }}
    >
      <Field label="Дата" htmlFor="meal-date">
        <input id="meal-date" type="date" className={controlClass} value={date} onChange={(event) => setDate(event.target.value)} required />
      </Field>
      <Field label="Приём" htmlFor="meal-slot">
        <select id="meal-slot" className={controlClass} value={slot} onChange={(event) => setSlot(event.target.value as MealSlot)}>
          {MEAL_SLOTS.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Блюдо" htmlFor="meal-title">
        <input id="meal-title" className={controlClass} value={title} onChange={(event) => setTitle(event.target.value)} required />
      </Field>
      <Field label="Калории" htmlFor="meal-kcal">
        <input id="meal-kcal" inputMode="numeric" className={controlClass} placeholder="Необязательно" value={kcal} onChange={(event) => setKcal(event.target.value)} />
      </Field>
      <Field label="Заметка" htmlFor="meal-note">
        <input id="meal-note" className={controlClass} value={note} onChange={(event) => setNote(event.target.value)} />
      </Field>
      {error ? <p className="text-sm text-accent">{error}</p> : null}
      <FormActions
        submit="Сохранить"
        canDelete={Boolean(initial)}
        onDelete={() => {
          if (initial) removeMeal(initial.id);
          onClose();
        }}
      />
    </form>
  );
}

export function NoteDialog({
  open,
  onOpenChange,
  initial,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initial?: Note | null;
}) {
  return (
    <Modal open={open} onOpenChange={onOpenChange} title={initial ? "Заметка" : "Новая заметка"}>
      {open ? <NoteForm key={initial?.id ?? "new-note"} initial={initial} onClose={() => onOpenChange(false)} /> : null}
    </Modal>
  );
}

function NoteForm({ initial, onClose }: { initial?: Note | null; onClose: () => void }) {
  const addNote = useJournal((state) => state.addNote);
  const updateNote = useJournal((state) => state.updateNote);
  const removeNote = useJournal((state) => state.removeNote);
  const [title, setTitle] = useState(initial?.title ?? "");
  const [body, setBody] = useState(initial?.body ?? "");
  const [pinned, setPinned] = useState(initial?.pinned ?? false);
  const [error, setError] = useState("");

  return (
    <form
      className="space-y-3"
      onSubmit={(event) => {
        event.preventDefault();
        if (!title.trim() && !body.trim()) {
          setError("Заметка пустая");
          return;
        }
        if (initial) updateNote(initial.id, { title: title.trim(), body: body.trim(), pinned });
        else {
          addNote({ title: title.trim() || "Без названия", body: body.trim() });
          if (pinned) {
            const created = useJournal.getState().notes[0];
            if (created) updateNote(created.id, { pinned: true });
          }
        }
        onClose();
      }}
    >
      <Field label="Заголовок" htmlFor="note-title">
        <input id="note-title" className={controlClass} value={title} onChange={(event) => setTitle(event.target.value)} />
      </Field>
      <Field label="Текст" htmlFor="note-body">
        <textarea id="note-body" className={areaClass} value={body} onChange={(event) => setBody(event.target.value)} />
      </Field>
      <label className="flex h-11 items-center gap-3 text-sm">
        <input type="checkbox" checked={pinned} onChange={(event) => setPinned(event.target.checked)} />
        Закрепить сверху
      </label>
      {error ? <p className="text-sm text-accent">{error}</p> : null}
      <FormActions
        submit="Сохранить"
        canDelete={Boolean(initial)}
        onDelete={() => {
          if (initial) removeNote(initial.id);
          onClose();
        }}
      />
    </form>
  );
}

export function MarkDialog({
  open,
  onOpenChange,
  initial,
  defaultDate,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initial?: DayMark | null;
  defaultDate?: string;
}) {
  return (
    <Modal open={open} onOpenChange={onOpenChange} title={initial ? "Пометка дня" : "Пометка на день"}>
      {open ? (
        <MarkForm key={initial?.id ?? `mark-${defaultDate ?? ""}`} initial={initial} defaultDate={defaultDate} onClose={() => onOpenChange(false)} />
      ) : null}
    </Modal>
  );
}

function MarkForm({
  initial,
  defaultDate,
  onClose,
}: {
  initial?: DayMark | null;
  defaultDate?: string;
  onClose: () => void;
}) {
  const addMark = useJournal((state) => state.addMark);
  const updateMark = useJournal((state) => state.updateMark);
  const removeMark = useJournal((state) => state.removeMark);
  const [date, setDate] = useState(initial?.date ?? defaultDate ?? todayKey());
  const [title, setTitle] = useState(initial?.title ?? "");
  const [body, setBody] = useState(initial?.body ?? "");
  const [error, setError] = useState("");

  return (
    <form
      className="space-y-3"
      onSubmit={(event) => {
        event.preventDefault();
        if (!title.trim()) {
          setError("Добавьте короткий заголовок");
          return;
        }
        const payload = { date, title: title.trim(), body: body.trim() };
        if (initial) updateMark(initial.id, payload);
        else addMark(payload);
        onClose();
      }}
    >
      <Field label="Дата" htmlFor="mark-date">
        <input id="mark-date" type="date" className={controlClass} value={date} onChange={(event) => setDate(event.target.value)} required />
      </Field>
      <Field label="Заголовок" htmlFor="mark-title">
        <input id="mark-title" className={controlClass} value={title} onChange={(event) => setTitle(event.target.value)} required />
      </Field>
      <Field label="Текст" htmlFor="mark-body">
        <textarea id="mark-body" className={areaClass} value={body} onChange={(event) => setBody(event.target.value)} />
      </Field>
      {error ? <p className="text-sm text-accent">{error}</p> : null}
      <FormActions
        submit="Сохранить"
        canDelete={Boolean(initial)}
        onDelete={() => {
          if (initial) removeMark(initial.id);
          onClose();
        }}
      />
    </form>
  );
}
