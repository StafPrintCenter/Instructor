import { useState } from "react";
import { AttendanceMarkDialog } from "@/components/pages/trainings/shared";
import { AttendanceSection } from "./AttendanceSection";
import { LessonProgressSection } from "./LessonProgressSection";
import { QuizAttemptsSection } from "./QuizAttemptsSection";
import { StudentFollowUpHeader } from "./FollowUpHeader";
import { StudentStatsGrid } from "./StatsGrid";
import { StudentSubmissionsSection } from "./SubmissionsSection";
import type { APIInstructorStudentOverview } from "@/data/training-students";
import type { SubmissionStatus } from "@/data/submissions";

export interface StudentDetailFilters {
  submissionsQuery: string;
  submissionsStatus: SubmissionStatus | "all";
  submissionsPage: number;
  quizAttemptsQuery: string;
  quizAttemptsStatus: "in_progress" | "submitted" | "expired" | "graded" | "all";
  quizAttemptsPage: number;
  progressQuery: string;
  progressStatus: "not_started" | "in_progress" | "completed" | "all";
  progressPage: number;
  attendanceQuery: string;
  attendanceStatus: "present" | "late" | "absent" | "excused" | "all";
  attendancePage: number;
}

export type StudentDetailFilterUpdate = Partial<{
  submissionsQuery: string;
  submissionsStatus: StudentDetailFilters["submissionsStatus"];
  submissionsPage: number;
  quizAttemptsQuery: string;
  quizAttemptsStatus: StudentDetailFilters["quizAttemptsStatus"];
  quizAttemptsPage: number;
  progressQuery: string;
  progressStatus: StudentDetailFilters["progressStatus"];
  progressPage: number;
  attendanceQuery: string;
  attendanceStatus: StudentDetailFilters["attendanceStatus"];
  attendancePage: number;
}>;

interface StudentDetailContentProps {
  trainingId: string;
  detail: APIInstructorStudentOverview;
  studentName: string;
  filters: StudentDetailFilters;
  onFiltersChange: (filters: StudentDetailFilterUpdate) => void;
}

export function StudentDetailContent({
  trainingId,
  detail,
  studentName,
  filters,
  onFiltersChange,
}: StudentDetailContentProps) {
  const [attendanceOpen, setAttendanceOpen] = useState(false);
  const { data: student, lessonProgress, quizAttempts, submissions, attendance } = detail;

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
        trainingId={trainingId}
        student={student}
        submissions={submissions}
        meta={detail.submissionsMeta}
        filters={{
          query: filters.submissionsQuery,
          status: filters.submissionsStatus,
          page: filters.submissionsPage,
        }}
        onFiltersChange={onFiltersChange}
      />
      <QuizAttemptsSection
        trainingId={trainingId}
        attempts={quizAttempts}
        studentName={studentName}
        meta={detail.quizAttemptsMeta}
        filters={{
          query: filters.quizAttemptsQuery,
          status: filters.quizAttemptsStatus,
          page: filters.quizAttemptsPage,
        }}
        onFiltersChange={onFiltersChange}
      />
      <LessonProgressSection
        lessons={lessonProgress}
        meta={detail.lessonProgressMeta}
        filters={{
          query: filters.progressQuery,
          status: filters.progressStatus,
          page: filters.progressPage,
        }}
        onFiltersChange={onFiltersChange}
      />
      <AttendanceSection
        trainingId={trainingId}
        attendance={attendance}
        filters={{
          query: filters.attendanceQuery,
          status: filters.attendanceStatus,
          page: filters.attendancePage,
        }}
        onFiltersChange={onFiltersChange}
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
