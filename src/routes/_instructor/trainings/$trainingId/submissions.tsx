import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { AlertTriangle, ArrowLeft, Inbox, RefreshCw } from "lucide-react";
import { EmptyState } from "@/components/shared";
import { PageHeader } from "@/components/site";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FilePreviewModal } from "@/components/site/FilePreviewModal";
import { ListSearchBar, PaginationBar } from "@/components/site";
import { SubmissionCard, SubmissionGradeDialog } from "@/components/pages/submissions";
import {
  SUBMISSION_STATUSES,
  instructorSubmissionStatusLabels,
  type APIInstructorSubmission,
  type SubmissionStatus,
} from "@/data/submissions";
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
  const filters = {
    status: search.status ?? "all",
    studentId: search.studentId ?? "all",
    query: search.query ?? "",
    from: search.from ?? "",
    to: search.to ?? "",
    sortDir: search.sortDir ?? "desc",
    page: search.page ?? 1,
  };
  const navigate = Route.useNavigate();
  const [queryInput, setQueryInput] = useState(filters.query);
  useEffect(() => setQueryInput(filters.query), [filters.query]);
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
  const [toGrade, setToGrade] = useState<APIInstructorSubmission | null>(null);
  const [preview, setPreview] = useState<{ url: string; title: string } | null>(null);

  useEffect(() => {
    if (pagination && filters.page > pagination.lastPage) {
      void navigate({ search: (previous) => ({ ...previous, page: pagination.lastPage }) });
    }
  }, [pagination, filters.page, navigate]);

  const updateFilters = (
    next: Partial<{
      status: SubmissionStatus;
      studentId: string;
      query: string;
      from: string;
      to: string;
      sortDir: "asc" | "desc";
      page: number;
    }>,
  ) => {
    void navigate({ search: (previous) => ({ ...previous, ...next }) });
  };
  const changeStatus = (status: SubmissionStatus | "all") =>
    updateFilters({ status: status === "all" ? undefined : status, page: 1 });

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

  const statusOptions: (SubmissionStatus | "all")[] = ["all", ...SUBMISSION_STATUSES];

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow={training.theme}
        title="Soumissions de la formation"
        description={training.title}
        actions={backButton}
      />

      <div className="space-y-3">
        <div className="flex flex-col gap-3 lg:flex-row">
          <ListSearchBar
            value={queryInput}
            placeholder="Nom, e-mail ou titre de leçon"
            onChange={setQueryInput}
            onSearch={() => updateFilters({ query: queryInput.trim(), page: 1 })}
            className="lg:flex-1"
          />
          <Select
            value={filters.studentId}
            onValueChange={(studentId) => updateFilters({ studentId, page: 1 })}
          >
            <SelectTrigger className="lg:w-64">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous les apprenants</SelectItem>
              {students.map((student) => (
                <SelectItem key={student.studentId} value={student.studentId}>
                  {student.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            value={filters.sortDir}
            onValueChange={(sortDir: "asc" | "desc") => updateFilters({ sortDir, page: 1 })}
          >
            <SelectTrigger className="lg:w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="desc">Plus récents</SelectItem>
              <SelectItem value="asc">Plus anciens</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <div className="space-y-1">
            <Label htmlFor="training-submissions-from">À partir du</Label>
            <Input
              id="training-submissions-from"
              type="date"
              value={filters.from}
              onChange={(event) => updateFilters({ from: event.target.value, page: 1 })}
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="training-submissions-to">Jusqu'au</Label>
            <Input
              id="training-submissions-to"
              type="date"
              value={filters.to}
              onChange={(event) => updateFilters({ to: event.target.value, page: 1 })}
            />
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {statusOptions.map((f) => (
            <Button
              key={f}
              size="sm"
              variant={filters.status === f ? "accent" : "outline"}
              onClick={() => changeStatus(f)}
            >
              {f === "all" ? "Tous" : instructorSubmissionStatusLabels[f]}
            </Button>
          ))}
        </div>
      </div>

      {isStudentsLoading ? (
        <div className="h-28 animate-pulse rounded-lg bg-muted" />
      ) : students.length === 0 ? (
        <EmptyState
          icon={<Inbox className="size-6" />}
          title="Aucun apprenant inscrit"
          description="Les soumissions apparaîtront dès que des apprenants seront inscrits à cette formation."
        />
      ) : isSubmissionsLoading ? (
        <div className="space-y-4">
          <div className="h-28 animate-pulse rounded-lg bg-muted" />
          <div className="h-28 animate-pulse rounded-lg bg-muted" />
          <div className="h-28 animate-pulse rounded-lg bg-muted" />
        </div>
      ) : isError ? (
        <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed p-8 text-center">
          <AlertTriangle className="size-6 text-destructive" />
          <p className="text-sm text-muted-foreground">
            Impossible de charger toutes les soumissions.
          </p>
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            <RefreshCw className="size-4" /> Réessayer
          </Button>
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Inbox className="size-6" />}
          title="Aucune soumission"
          description="Aucun travail ne correspond à ces filtres."
        />
      ) : (
        <div className="space-y-4">
          {items.map((s) => (
            <SubmissionCard
              key={s.id}
              submission={s}
              onGrade={setToGrade}
              onPreview={(url, title) => setPreview({ url, title })}
              renderStudent={(sub) => (
                <Link
                  to="/trainings/$trainingId/students/$studentId"
                  params={{ trainingId, studentId: sub.studentId }}
                  className="font-medium hover:underline"
                >
                  {sub.studentName}
                </Link>
              )}
            />
          ))}
          {pagination ? (
            <PaginationBar
              page={pagination.currentPage}
              lastPage={pagination.lastPage}
              total={pagination.total}
              onPageChange={(page) => updateFilters({ page })}
            />
          ) : null}
        </div>
      )}

      <SubmissionGradeDialog submission={toGrade} onClose={() => setToGrade(null)} />

      <FilePreviewModal
        url={preview?.url ?? null}
        title={preview?.title ?? ""}
        onClose={() => setPreview(null)}
      />
    </div>
  );
}
