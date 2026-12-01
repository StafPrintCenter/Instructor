import type { SubmissionStatus } from "@/data/submissions";

export interface StudentDetailSearch {
  submissionsQuery: string;
  submissionsStatus: SubmissionStatus;
  submissionsPage: number;
  quizAttemptsQuery: string;
  quizAttemptsStatus: "in_progress" | "submitted" | "expired" | "graded";
  quizAttemptsPage: number;
  progressQuery: string;
  progressStatus: "not_started" | "in_progress" | "completed";
  progressPage: number;
  attendanceQuery: string;
  attendanceStatus: "present" | "late" | "absent" | "excused";
  attendancePage: number;
}

export function validateStudentDetailSearch(
  search: Record<string, unknown>,
): Partial<StudentDetailSearch> {
  return {
    submissionsQuery:
      typeof search.submissionsQuery === "string" ? search.submissionsQuery : undefined,
    submissionsStatus: ["submitted", "under_review", "validated", "rejected"].includes(
      String(search.submissionsStatus),
    )
      ? (search.submissionsStatus as SubmissionStatus)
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
      ? (search.quizAttemptsStatus as StudentDetailSearch["quizAttemptsStatus"])
      : undefined,
    quizAttemptsPage:
      Number.isInteger(Number(search.quizAttemptsPage)) && Number(search.quizAttemptsPage) > 0
        ? Number(search.quizAttemptsPage)
        : undefined,
    progressQuery: typeof search.progressQuery === "string" ? search.progressQuery : undefined,
    progressStatus: ["not_started", "in_progress", "completed"].includes(
      String(search.progressStatus),
    )
      ? (search.progressStatus as StudentDetailSearch["progressStatus"])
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
      ? (search.attendanceStatus as StudentDetailSearch["attendanceStatus"])
      : undefined,
    attendancePage:
      Number.isInteger(Number(search.attendancePage)) && Number(search.attendancePage) > 0
        ? Number(search.attendancePage)
        : undefined,
  };
}
