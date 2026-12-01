import { useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  StudentDetailContent,
  StudentFollowUpError,
  StudentFollowUpFallback,
  StudentFollowUpSkeleton,
  validateStudentDetailSearch,
} from "@/components/pages/trainings/detail/student";
import type {
  StudentDetailFilterUpdate,
  StudentDetailFilters,
} from "@/components/pages/trainings/detail/student";
import { useInstructorTrainingStudent } from "@/stores/useTrainingStudentsStore";
import { SITE } from "@/data/site";
import { useDynamicPageMetadata } from "@/hooks/useDynamicPageMetadata";

export const Route = createFileRoute("/_instructor/trainings/$trainingId/students/$studentId")({
  validateSearch: validateStudentDetailSearch,
  head: () => ({
    meta: [
      { title: `${SITE.tool} - Suivi d'un apprenant | ${SITE.name}` },
      {
        name: "description",
        content:
          "Consultez la progression, les travaux remis, les quiz et l'assiduité d'un apprenant.",
      },
    ],
  }),
  component: StudentDetailPage,
});

function StudentDetailPage() {
  const { trainingId, studentId } = Route.useParams();
  const search = Route.useSearch();
  const filters: StudentDetailFilters = {
    submissionsQuery: search.submissionsQuery ?? "",
    submissionsStatus: search.submissionsStatus ?? "all",
    submissionsPage: search.submissionsPage ?? 1,
    quizAttemptsQuery: search.quizAttemptsQuery ?? "",
    quizAttemptsStatus: search.quizAttemptsStatus ?? "all",
    quizAttemptsPage: search.quizAttemptsPage ?? 1,
    progressQuery: search.progressQuery ?? "",
    progressStatus: search.progressStatus ?? "all",
    progressPage: search.progressPage ?? 1,
    attendanceQuery: search.attendanceQuery ?? "",
    attendanceStatus: search.attendanceStatus ?? "all",
    attendancePage: search.attendancePage ?? 1,
  };
  const navigate = Route.useNavigate();
  const apiFilters = {
    submissionsQuery: filters.submissionsQuery,
    submissionsStatus: filters.submissionsStatus === "all" ? undefined : filters.submissionsStatus,
    submissionsPage: filters.submissionsPage,
    submissionsPerPage: 10,
    quizAttemptsQuery: filters.quizAttemptsQuery,
    quizAttemptsStatus:
      filters.quizAttemptsStatus === "all" ? undefined : filters.quizAttemptsStatus,
    quizAttemptsPage: filters.quizAttemptsPage,
    quizAttemptsPerPage: 10,
    progressQuery: filters.progressQuery,
    progressStatus: filters.progressStatus === "all" ? undefined : filters.progressStatus,
    progressPage: filters.progressPage,
    progressPerPage: 10,
    attendanceQuery: filters.attendanceQuery,
    attendanceStatus: filters.attendanceStatus === "all" ? undefined : filters.attendanceStatus,
    attendancePage: filters.attendancePage,
    attendancePerPage: 10,
  };
  const { detail, isLoading, isError, error, refetch } = useInstructorTrainingStudent(
    trainingId,
    studentId,
    apiFilters,
  );
  useEffect(() => {
    if (!detail) return;

    const corrections: Partial<
      Pick<
        StudentDetailFilters,
        "submissionsPage" | "quizAttemptsPage" | "progressPage" | "attendancePage"
      >
    > = {};
    if (filters.submissionsPage > detail.submissionsMeta.lastPage) {
      corrections.submissionsPage = Math.max(1, detail.submissionsMeta.lastPage);
    }
    if (filters.quizAttemptsPage > detail.quizAttemptsMeta.lastPage) {
      corrections.quizAttemptsPage = Math.max(1, detail.quizAttemptsMeta.lastPage);
    }
    if (filters.progressPage > detail.lessonProgressMeta.lastPage) {
      corrections.progressPage = Math.max(1, detail.lessonProgressMeta.lastPage);
    }
    if (filters.attendancePage > detail.attendance.meta.lastPage) {
      corrections.attendancePage = Math.max(1, detail.attendance.meta.lastPage);
    }
    if (Object.keys(corrections).length > 0) {
      void navigate({ search: (previous) => ({ ...previous, ...corrections }) });
    }
  }, [
    detail,
    filters.attendancePage,
    filters.progressPage,
    filters.quizAttemptsPage,
    filters.submissionsPage,
    navigate,
  ]);

  const studentName = detail
    ? `${detail.data.firstName} ${detail.data.lastName}`.trim() || detail.data.email
    : undefined;
  useDynamicPageMetadata(
    studentName ? `${SITE.tool} - ${studentName} | ${SITE.name}` : undefined,
    studentName
      ? `Suivi de ${studentName} dans la formation : progression, travaux, quiz et assiduité.`
      : undefined,
  );

  if (isLoading) return <StudentFollowUpSkeleton />;

  if (isError) {
    return (
      <StudentFollowUpFallback trainingId={trainingId}>
        <StudentFollowUpError
          message={error?.message || "Impossible de charger le suivi de cet apprenant."}
          onRetry={() => refetch()}
        />
      </StudentFollowUpFallback>
    );
  }

  if (!detail || !studentName) {
    return (
      <StudentFollowUpFallback trainingId={trainingId}>
        <p className="text-muted-foreground">Apprenant introuvable.</p>
      </StudentFollowUpFallback>
    );
  }

  return (
    <StudentDetailContent
      trainingId={trainingId}
      detail={detail}
      studentName={studentName}
      filters={filters}
      onFiltersChange={(next: StudentDetailFilterUpdate) => {
        const updates = {
          ...next,
          submissionsStatus: next.submissionsStatus === "all" ? undefined : next.submissionsStatus,
          quizAttemptsStatus:
            next.quizAttemptsStatus === "all" ? undefined : next.quizAttemptsStatus,
          progressStatus: next.progressStatus === "all" ? undefined : next.progressStatus,
          attendanceStatus: next.attendanceStatus === "all" ? undefined : next.attendanceStatus,
        };
        void navigate({ search: (previous) => ({ ...previous, ...updates }) });
      }}
    />
  );
}
