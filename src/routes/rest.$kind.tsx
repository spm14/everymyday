import { createFileRoute } from "@tanstack/react-router";
import { RestKindPage } from "@/components/pages/rest-kind-page";

export const Route = createFileRoute("/rest/$kind")({
  component: RestKindRoute,
});

function RestKindRoute() {
  const { kind } = Route.useParams();
  return <RestKindPage kind={kind} />;
}
