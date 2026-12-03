import { createFileRoute } from "@tanstack/react-router";
import {
  TrainingDetailSkeleton,
  TrainingDetailHero,
  TrainingDetailMetrics,
  TrainingDetailObjectives,
  TrainingSessionsSection,
  TrainingStudentsTable,
  TrainingInstructorsCard,
} from "@/components/pages/trainings/detail/home";
import { useInstructorTrainingOverview } from "@/stores/useTrainingsStore";
import type { InstructorTrainingStudentSort, PaymentStatus } from "@/data/trainings";
import { SITE } from "@/data/site";
import { useDynamicPageMetadata } from "@/hooks/useDynamicPageMetadata";

export const Route = createFileRoute("/_instructor/trainings/$trainingId/")({
  validateSearch: (
    search: Record<string, unknown>,
  ): Partial<{
    query: string;
    sortBy: "default" | "alpha" | "progress" | "date" | "attendance" | "lastActivity";
    sortDir: "asc" | "desc";
    paymentStatus: "unpaid" | "partial" | "paid";
    page: number;
  }> => ({
    query: typeof search.query === "string" ? search.query : undefined,
    sortBy: ["default", "alpha", "progress", "date", "attendance", "lastActivity"].includes(
      String(search.sortBy),
    )
      ? (search.sortBy as "default" | "alpha" | "progress" | "date" | "attendance" | "lastActivity")
      : undefined,
    sortDir:
      search.sortDir === "asc" || search.sortDir === "desc"
        ? (search.sortDir as "asc" | "desc")
        : undefined,
    paymentStatus: ["unpaid", "partial", "paid"].includes(String(search.paymentStatus))
      ? (search.paymentStatus as "unpaid" | "partial" | "paid")
      : undefined,
    page:
      Number.isInteger(Number(search.page)) && Number(search.page) > 0
        ? Number(search.page)
        : undefined,
  }),
  head: () => ({
    meta: [
      { title: `${SITE.tool} - Détail d'une formation | ${SITE.name}` },
      {
        name: "description",
        content: "Consultez les sessions, les apprenants inscrits et l'avancement de la formation.",
      },
    ],
  }),
  component: TrainingDetail,
});

function TrainingDetail() {
  const { trainingId } = Route.useParams();
  const search = Route.useSearch();
  const filters: {
    query: string;
    sortBy: InstructorTrainingStudentSort;
    sortDir: "asc" | "desc";
    paymentStatus: PaymentStatus | "all";
    page: number;
  } = {
    query: search.query ?? "",
    sortBy: search.sortBy ?? "default",
    sortDir: search.sortDir ?? "desc",
    paymentStatus: search.paymentStatus ?? "all",
    page: search.page ?? 1,
  };
  const navigate = Route.useNavigate();
  const { overview, isLoading } = useInstructorTrainingOverview(trainingId);
  useDynamicPageMetadata(
    overview ? `${SITE.tool} - ${overview.data.title} | ${SITE.name}` : undefined,
    overview
      ? `Suivez les sessions, les apprenants et l'avancement de la formation ${overview.data.title}.`
      : undefined,
  );

  if (isLoading || !overview) return <TrainingDetailSkeleton />;

  const { data: training, students, averageProgress, progressTrackingAvailable } = overview;
  const mainColor = training.coverColor || "var(--primary)";
  const isLead = training.instructors.some(
    (instructor) => instructor.isMe && instructor.role === "lead",
  );

  return (
    <div className="space-y-8">
      <TrainingDetailHero training={training} trainingId={trainingId} mainColor={mainColor} />

      <TrainingDetailMetrics
        training={training}
        averageProgress={averageProgress}
        progressTrackingAvailable={progressTrackingAvailable}
      />

      <TrainingDetailObjectives training={training} mainColor={mainColor} />

      <TrainingInstructorsCard instructors={training.instructors} mainColor={mainColor} />

      <TrainingSessionsSection trainingId={trainingId} mainColor={mainColor} />

      <TrainingStudentsTable
        trainingId={trainingId}
        students={students}
        mainColor={mainColor}
        canViewContactDetails={isLead}
        canViewFinancialData={isLead}
        filters={filters}
        onFiltersChange={(next) => {
          void navigate({
            search: (previous) => ({
              ...previous,
              ...next,
              paymentStatus: next.paymentStatus === "all" ? undefined : next.paymentStatus,
            }),
          });
        }}
      />
    </div>
  );
}
