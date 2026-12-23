import { createFileRoute } from "@tanstack/react-router";
import { SubjectPage } from "@/components/pages/subject-page";

export const Route = createFileRoute("/study/$subjectId")({
  component: SubjectRoute,
});

function SubjectRoute() {
  const { subjectId } = Route.useParams();
  return <SubjectPage subjectId={subjectId} />;
}
