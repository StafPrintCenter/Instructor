import { useState } from "react";
import { Users } from "lucide-react";
import { AttendanceMarkDialog } from "@/components/pages/trainings/shared";
import { useInstructorTrainingOverview } from "@/stores/useTrainingsStore";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StudentsFilters } from "./Filters";
import { StudentsTableContent } from "./Content";
import type { TrainingStudentsTableProps } from "./types";

export function TrainingStudentsTable({
  trainingId,
  students,
  mainColor,
  canViewContactDetails,
  canViewFinancialData,
  filters,
  onFiltersChange,
}: TrainingStudentsTableProps) {
  const [attendanceFor, setAttendanceFor] = useState<{ enrollmentId: string; name: string } | null>(
    null,
  );
  const { overview, isLoading, isError, refetch } = useInstructorTrainingOverview(trainingId, {
    query: filters.query,
    sortBy: filters.sortBy,
    sortDir: filters.sortDir,
    paymentStatus: canViewFinancialData ? filters.paymentStatus : "all",
    page: filters.page,
    perPage: 12,
  });
  const pageStudents = overview?.students ?? students;

  return (
    <>
      <Card className="border-border/70">
        <CardHeader className="gap-4">
          <CardTitle className="flex items-center gap-2 font-display text-xl">
            <Users className="size-5" style={{ color: mainColor }} /> Apprenants inscrits (
            {pageStudents.meta.total})
          </CardTitle>
          <StudentsFilters
            filters={filters}
            canViewContactDetails={canViewContactDetails}
            canViewFinancialData={canViewFinancialData}
            onFiltersChange={onFiltersChange}
          />
        </CardHeader>
        <CardContent>
          <StudentsTableContent
            trainingId={trainingId}
            students={pageStudents}
            filters={filters}
            canViewContactDetails={canViewContactDetails}
            canViewFinancialData={canViewFinancialData}
            isLoading={isLoading}
            isError={isError}
            onRetry={() => refetch()}
            onPageChange={(page) => onFiltersChange({ page })}
            onMarkAttendance={(enrollmentId, name) => setAttendanceFor({ enrollmentId, name })}
          />
        </CardContent>
      </Card>

      <AttendanceMarkDialog
        enrollmentId={attendanceFor?.enrollmentId ?? null}
        studentName={attendanceFor?.name}
        onClose={() => setAttendanceFor(null)}
      />
    </>
  );
}
