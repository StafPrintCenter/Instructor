import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/site";
import { StudentsList } from "@/components/pages/students/home";
import { SITE } from "@/data/site";

export const Route = createFileRoute("/_instructor/students/")({
  validateSearch: (
    search: Record<string, unknown>,
  ): Partial<{ query: string; trainingId: string; page: number }> => ({
    query: typeof search.query === "string" ? search.query : undefined,
    trainingId: typeof search.trainingId === "string" ? search.trainingId : undefined,
    page:
      Number.isInteger(Number(search.page)) && Number(search.page) > 0
        ? Number(search.page)
        : undefined,
  }),
  head: () => ({
    meta: [
      { title: `${SITE.tool} - Mes apprenants | ${SITE.name}` },
      {
        name: "description",
        content:
          "Retrouvez les apprenants inscrits à vos formations et consultez leur progression ainsi que leur activité récente.",
      },
    ],
  }),
  component: StudentsPage,
});

function StudentsPage() {
  const search = Route.useSearch();
  const filters = {
    query: search.query ?? "",
    trainingId: search.trainingId ?? "all",
    page: search.page ?? 1,
  };
  const navigate = Route.useNavigate();

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Suivi"
        title="Mes apprenants"
        description="Apprenants inscrits à vos formations, avec leur progression et leur dernière activité."
      />
      <StudentsList
        filters={filters}
        onFiltersChange={(next) => {
          void navigate({ search: (previous) => ({ ...previous, ...next }) });
        }}
      />
    </div>
  );
}
