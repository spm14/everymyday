import { createFileRoute } from "@tanstack/react-router";
import { StudyPage } from "@/components/pages/study-page";

export const Route = createFileRoute("/study")({
  component: StudyPage,
});
