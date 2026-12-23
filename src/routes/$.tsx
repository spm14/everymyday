import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/$")({
  component: MissingPage,
});

function MissingPage() {
  return (
    <div className="py-16 text-center">
      <h1 className="font-display text-3xl">Такой страницы нет</h1>
      <p className="mt-2 text-sm text-muted">Вернитесь к сегодняшнему дню.</p>
      <Link to="/" className="mt-5 inline-flex h-11 items-center rounded-full bg-accent px-4 text-sm text-accent-ink">
        На сегодня
      </Link>
    </div>
  );
}
