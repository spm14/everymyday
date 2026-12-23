import { createFileRoute } from "@tanstack/react-router";
import { NotesPage } from "@/components/pages/notes-page";

export const Route = createFileRoute("/notes")({
  component: NotesPage,
});
