import { useEffect } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/site";
import { Button } from "@/components/ui/button";
import {
  TrainingSubmissionsFilters,
  TrainingSubmissionsResults,
  type TrainingSubmissionsFilterUpdate,
  type TrainingSubmissionsFilterValues,
} from "@/components/pages/trainings/detail/submissions";
import type { SubmissionStatus } from "@/data/submissions";
import type { InstructorPaginationMeta } from "@/data/pagination";
import { useInstructorTrainingOverview } from "@/stores/useTrainingsStore";
import { useInstructorStudentsList } from "@/stores/useStudentsStore";
import { useInstructorSubmissionsList } from "@/stores/useSubmissionsStore";
import { SITE } from "@/data/site";
import { useDynamicPageMetadata } from "@/hooks/useDynamicPageMetadata";

export const Route = createFileRoute("/_instructor/trainings/$trainingId/submissions")({
  validateSearch: (
    search: Record<string, unknown>,
  ): Partial<{
    status: SubmissionStatus;
    studentId: string;
    query: string;
    from: string;
    to: string;
    sortDir: "asc" | "desc";
    page: number;
  }> => ({
    status: ["submitted", "under_review", "validated", "rejected"].includes(String(search.status))
      ? (search.status as SubmissionStatus)
      : undefined,
    studentId: typeof search.studentId === "string" ? search.studentId : undefined,
    query: typeof search.query === "string" ? search.query : undefined,
    from: typeof search.from === "string" ? search.from : undefined,
    to: typeof search.to === "string" ? search.to : undefined,
    sortDir:
      search.sortDir === "asc" || search.sortDir === "desc"
        ? (search.sortDir as "asc" | "desc")
        : undefined,
    page:
      Number.isInteger(Number(search.page)) && Number(search.page) > 0
        ? Number(search.page)
        : undefined,
  }),
  head: () => ({
    meta: [
      { title: `${SITE.tool} - Travaux rendus d'une formation | ${SITE.name}` },
      {
        name: "description",
        content: "Consultez et évaluez les travaux remis par les apprenants de cette formation.",
      },
    ],
  }),
  component: TrainingSubmissionsPage,
});

function TrainingSubmissionsPage() {
  const { trainingId } = Route.useParams();
  const search = Route.useSearch();
  const filters: TrainingSubmissionsFilterValues = {
    status: search.status ?? "all",
    studentId: search.studentId ?? "all",
    query: search.query ?? "",
    from: search.from ?? "",
    to: search.to ?? "",
    sortDir: search.sortDir ?? "desc",
    page: search.page ?? 1,
  };
  const navigate = Route.useNavigate();
  const { overview, isLoading: isOverviewLoading } = useInstructorTrainingOverview(trainingId);
  useDynamicPageMetadata(
    overview ? `${SITE.tool} - Travaux rendus : ${overview.data.title} | ${SITE.name}` : undefined,
    overview
      ? `Consultez et évaluez les travaux remis par les apprenants de la formation ${overview.data.title}.`
      : undefined,
  );

  const { students, isLoading: isStudentsLoading } = useInstructorStudentsList({
    trainingId,
    page: 1,
    perPage: 100,
  });
  const {
    items,
    meta,
    isLoading: isSubmissionsLoading,
    isError,
    refetch,
  } = useInstructorSubmissionsList({
    trainingId,
    status: filters.status === "all" ? undefined : filters.status,
    studentId: filters.studentId === "all" ? undefined : filters.studentId,
    query: filters.query || undefined,
    from: filters.from || undefined,
    to: filters.to || undefined,
    sortBy: "date",
    sortDir: filters.sortDir,
    page: filters.page,
    perPage: 12,
  });
  const pagination = meta as InstructorPaginationMeta | null;

  useEffect(() => {
    if (pagination && filters.page > pagination.lastPage) {
      void navigate({ search: (previous) => ({ ...previous, page: pagination.lastPage }) });
    }
  }, [pagination, filters.page, navigate]);

  const updateFilters = (next: TrainingSubmissionsFilterUpdate) => {
    void navigate({ search: (previous) => ({ ...previous, ...next }) });
  };

  const backButton = (
    <Button asChild variant="outline" size="sm">
      <Link to="/trainings/$trainingId" params={{ trainingId }}>
        <ArrowLeft className="size-4" /> Retour à la formation
      </Link>
    </Button>
  );

  if (isOverviewLoading || !overview) {
    return (
      <div className="space-y-6">
        <div className="h-16 animate-pulse rounded-lg bg-muted" />
        <div className="h-28 animate-pulse rounded-lg bg-muted" />
        <div className="h-28 animate-pulse rounded-lg bg-muted" />
      </div>
    );
  }

  const training = overview.data;

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow={training.theme}
        title="Soumissions de la formation"
        description={training.title}
        actions={backButton}
      />

      <TrainingSubmissionsFilters
        filters={filters}
        students={students}
        onFiltersChange={updateFilters}
      />
      <TrainingSubmissionsResults
        trainingId={trainingId}
        students={students}
        isStudentsLoading={isStudentsLoading}
        items={items}
        meta={pagination}
        isSubmissionsLoading={isSubmissionsLoading}
        isError={isError}
        onRetry={() => refetch()}
        onPageChange={(page) => updateFilters({ page })}
      />
    </div>
  );
}
