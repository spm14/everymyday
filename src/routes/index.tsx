import { createFileRoute } from "@tanstack/react-router";
import { TodayPage } from "@/components/pages/today";

export const Route = createFileRoute("/")({
  component: TodayPage,
});
