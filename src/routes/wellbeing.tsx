import { createFileRoute } from "@tanstack/react-router";
import { WellbeingPage } from "@/components/pages/wellbeing-page";

export const Route = createFileRoute("/wellbeing")({
  component: WellbeingPage,
});
