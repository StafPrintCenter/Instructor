import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/site";
import { TrainingsListItem } from "@/components/pages/trainings/home";
import { SITE } from "@/data/site";

export const Route = createFileRoute("/_instructor/trainings/")({
  validateSearch: (
    search: Record<string, unknown>,
  ): Partial<{
    query: string;
    sortBy: "alpha" | "date" | "assigned";
    sortDir: "asc" | "desc";
  }> => ({
    query: typeof search.query === "string" ? search.query : undefined,
    sortBy:
      search.sortBy === "alpha" || search.sortBy === "date" || search.sortBy === "assigned"
        ? (search.sortBy as "alpha" | "date" | "assigned")
        : undefined,
    sortDir:
      search.sortDir === "asc" || search.sortDir === "desc"
        ? (search.sortDir as "asc" | "desc")
        : undefined,
  }),
  head: () => ({
    meta: [
      { title: `${SITE.tool} - Mes formations | ${SITE.name}` },
      {
        name: "description",
        content:
          "Consultez vos formations assignées, leurs dates, leurs cohortes et l'avancement des apprenants.",
      },
    ],
  }),
  component: TrainingsPage,
});

function TrainingsPage() {
  const search = Route.useSearch();
  const filters = {
    query: search.query ?? "",
    sortBy: search.sortBy ?? "assigned",
    sortDir: search.sortDir ?? "desc",
  };
  const navigate = Route.useNavigate();
  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Pédagogie"
        title="Mes formations assignées"
        description="Seul l'administrateur crée les formations ; vous en remplissez le contenu pédagogique."
      />

      <TrainingsListItem
        filters={filters}
        onFiltersChange={(next) => {
          void navigate({ search: (previous) => ({ ...previous, ...next }) });
        }}
      />
    </div>
  );
}
