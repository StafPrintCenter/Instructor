import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { AttendanceMarkDialog } from "@/components/pages/trainings/shared";
import {
  AttendanceSection,
  LessonProgressSection,
  QuizAttemptsSection,
  StudentFollowUpError,
  StudentFollowUpFallback,
  StudentFollowUpHeader,
  StudentFollowUpSkeleton,
  StudentStatsGrid,
  StudentSubmissionsSection,
} from "@/components/pages/trainings/detail/student";
import { useInstructorTrainingStudent } from "@/stores/useTrainingStudentsStore";
import { SITE } from "@/data/site";
import { useDynamicPageMetadata } from "@/hooks/useDynamicPageMetadata";

export const Route = createFileRoute("/_instructor/trainings/$trainingId/students/$studentId")({
  validateSearch: (
    search: Record<string, unknown>,
  ): Partial<{
    submissionsQuery: string;
    submissionsStatus: string;
    submissionsPage: number;
    quizAttemptsQuery: string;
    quizAttemptsStatus: string;
    quizAttemptsPage: number;
    progressQuery: string;
    progressStatus: string;
    progressPage: number;
    attendanceQuery: string;
    attendanceStatus: string;
    attendancePage: number;
  }> => ({
    submissionsQuery:
      typeof search.submissionsQuery === "string" ? search.submissionsQuery : undefined,
    submissionsStatus: ["submitted", "under_review", "validated", "rejected"].includes(
      String(search.submissionsStatus),
    )
      ? (search.submissionsStatus as string)
      : undefined,
    submissionsPage:
      Number.isInteger(Number(search.submissionsPage)) && Number(search.submissionsPage) > 0
        ? Number(search.submissionsPage)
        : undefined,
    quizAttemptsQuery:
      typeof search.quizAttemptsQuery === "string" ? search.quizAttemptsQuery : undefined,
    quizAttemptsStatus: ["in_progress", "submitted", "expired", "graded"].includes(
      String(search.quizAttemptsStatus),
    )
      ? (search.quizAttemptsStatus as string)
      : undefined,
    quizAttemptsPage:
      Number.isInteger(Number(search.quizAttemptsPage)) && Number(search.quizAttemptsPage) > 0
        ? Number(search.quizAttemptsPage)
        : undefined,
    progressQuery: typeof search.progressQuery === "string" ? search.progressQuery : undefined,
    progressStatus: ["not_started", "in_progress", "completed"].includes(
      String(search.progressStatus),
    )
      ? (search.progressStatus as string)
      : undefined,
    progressPage:
      Number.isInteger(Number(search.progressPage)) && Number(search.progressPage) > 0
        ? Number(search.progressPage)
        : undefined,
    attendanceQuery:
      typeof search.attendanceQuery === "string" ? search.attendanceQuery : undefined,
    attendanceStatus: ["present", "late", "absent", "excused"].includes(
      String(search.attendanceStatus),
    )
      ? (search.attendanceStatus as string)
      : undefined,
    attendancePage:
      Number.isInteger(Number(search.attendancePage)) && Number(search.attendancePage) > 0
        ? Number(search.attendancePage)
        : undefined,
  }),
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
  const filters = {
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

    const corrections: Partial<typeof filters> = {};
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
  const [attendanceOpen, setAttendanceOpen] = useState(false);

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

  const { data: student, lessonProgress, quizAttempts, submissions, attendance } = detail;
  const updateFilters = <T extends object>(next: T) => {
    void navigate({ search: (previous) => ({ ...previous, ...next }) });
  };

  return (
    <div className="space-y-8">
      <StudentFollowUpHeader
        trainingId={trainingId}
        name={studentName}
        email={student.email}
        onMarkAttendance={() => setAttendanceOpen(true)}
      />

      <StudentStatsGrid student={student} attendanceRatio={attendance.ratio} />
      <StudentSubmissionsSection
        student={student}
        submissions={submissions}
        meta={detail.submissionsMeta}
        filters={{
          query: filters.submissionsQuery,
          status: filters.submissionsStatus,
          page: filters.submissionsPage,
        }}
        onFiltersChange={updateFilters}
      />
      <QuizAttemptsSection
        attempts={quizAttempts}
        studentName={studentName}
        meta={detail.quizAttemptsMeta}
        filters={{
          query: filters.quizAttemptsQuery,
          status: filters.quizAttemptsStatus,
          page: filters.quizAttemptsPage,
        }}
        onFiltersChange={updateFilters}
      />
      <LessonProgressSection
        lessons={lessonProgress}
        meta={detail.lessonProgressMeta}
        filters={{
          query: filters.progressQuery,
          status: filters.progressStatus,
          page: filters.progressPage,
        }}
        onFiltersChange={updateFilters}
      />
      <AttendanceSection
        attendance={attendance}
        filters={{
          query: filters.attendanceQuery,
          status: filters.attendanceStatus,
          page: filters.attendancePage,
        }}
        onFiltersChange={updateFilters}
        onMark={() => setAttendanceOpen(true)}
      />

      <AttendanceMarkDialog
        enrollmentId={attendanceOpen ? student.enrollmentId : null}
        studentName={studentName}
        onClose={() => setAttendanceOpen(false)}
      />
    </div>
  );
}
