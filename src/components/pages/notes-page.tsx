import { Pin } from "lucide-react";
import { useMemo, useState } from "react";
import { NoteDialog } from "@/components/forms";
import { Button, EmptyState, PageHeader } from "@/components/ui";
import { controlClass } from "@/components/ui";
import { useJournal } from "@/lib/journal/store";
import type { Note } from "@/lib/journal/types";

export function NotesPage() {
  const notes = useJournal((state) => state.notes);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Note | null>(null);
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...notes]
      .filter((note) => !q || `${note.title} ${note.body}`.toLowerCase().includes(q))
      .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.updatedAt - a.updatedAt);
  }, [notes, query]);

  return (
    <div>
      <PageHeader
        kicker="Тетрадь"
        title="Заметки"
        action={
          <Button type="button" onClick={() => { setEditing(null); setOpen(true); }}>
            + Заметка
          </Button>
        }
      />
      <input className={controlClass} placeholder="Поиск" value={query} onChange={(event) => setQuery(event.target.value)} />
      {notes.length === 0 ? (
        <div className="mt-4">
          <EmptyState title="Заметок нет" text="Короткие списки, идеи и конспекты живут здесь, отдельно от пометок в календаре." />
        </div>
      ) : visible.length === 0 ? (
        <p className="mt-4 text-sm text-muted">Ничего не нашлось.</p>
      ) : (
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {visible.map((note) => (
            <li key={note.id}>
              <button
                type="button"
                onClick={() => { setEditing(note); setOpen(true); }}
                className="flex h-full w-full flex-col rounded-2xl border border-line bg-surface p-4 text-left"
              >
                <span className="flex items-center gap-2">
                  {note.pinned ? <Pin className="size-4 text-accent" /> : null}
                  <span className="truncate font-medium">{note.title || "Без названия"}</span>
                </span>
                <span className="mt-2 line-clamp-4 text-sm whitespace-pre-wrap text-muted">{note.body || "Пустая заметка"}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <NoteDialog open={open} onOpenChange={setOpen} initial={editing} />
    </div>
  );
}
