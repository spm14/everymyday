import { createFileRoute } from "@tanstack/react-router";
import { CalcPage } from "@/components/pages/calc-page";

export const Route = createFileRoute("/calc")({
  component: CalcPage,
});
