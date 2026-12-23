import { createFileRoute } from "@tanstack/react-router";
import { RestPage } from "@/components/pages/rest-page";

export const Route = createFileRoute("/rest")({
  component: RestPage,
});
