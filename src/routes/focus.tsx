import { createFileRoute } from "@tanstack/react-router";
import { FocusPage } from "@/components/pages/focus-page";

export const Route = createFileRoute("/focus")({
  component: FocusPage,
});
