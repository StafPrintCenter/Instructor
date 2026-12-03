import { useEffect, useState } from "react";
import { CalendarCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  getAttendanceStatusBadgeClass,
  getAttendanceStatusLabel,
  type AttendanceStatus,
} from "@/data/attendance";
import type {
  APIInstructorStudentOverview,
  APIInstructorStudentAttendanceEntry,
} from "@/data/training-students";
import { formatDate, formatDateTime } from "@/lib/date-time";
import { cn } from "@/lib/utils";
import { PaginationBar } from "@/components/site";
import { FollowUpCard } from "./FollowUpCard";
import { FollowUpFilters } from "./FollowUpFilters";
import { useTrainingCapability } from "@/components/access/useTrainingCapability";

function AttendanceEntry({ entry }: { entry: APIInstructorStudentAttendanceEntry }) {
  return (
    <li className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border/60 px-3 py-2">
      <span className="text-sm font-medium">{formatDate(entry.date)}</span>
      <div className="flex items-center gap-3">
        <span className="text-xs text-muted-foreground">
          Renseignée le {formatDateTime(entry.markedAt)}
        </span>
        <Badge
          variant="outline"
          className={cn("border font-medium", getAttendanceStatusBadgeClass(entry.status))}
        >
          {getAttendanceStatusLabel(entry.status)}
        </Badge>
      </div>
    </li>
  );
}

interface AttendanceSectionProps {
  trainingId: string;
  attendance: APIInstructorStudentOverview["attendance"];
  filters: { query: string; status: AttendanceStatus | "all"; page: number };
  onFiltersChange: (
    filters: Partial<{
      attendanceQuery: string;
      attendanceStatus: AttendanceStatus | "all";
      attendancePage: number;
    }>,
  ) => void;
  onMark: () => void;
}

export function AttendanceSection({
  trainingId,
  attendance,
  filters,
  onFiltersChange,
  onMark,
}: AttendanceSectionProps) {
  const [queryInput, setQueryInput] = useState(filters.query);
  const { allowed: canMarkAttendance, isError: accessError } = useTrainingCapability(
    trainingId,
    "students.markAttendance",
  );
  useEffect(() => setQueryInput(filters.query), [filters.query]);

  return (
    <FollowUpCard
      title={`Assiduité (${attendance.meta.total})`}
      action={
        canMarkAttendance ? (
          <Button size="sm" variant="outline" onClick={onMark}>
            <CalendarCheck className="size-4" /> Marquer
          </Button>
        ) : undefined
      }
    >
      {accessError ? (
        <p role="alert" className="text-sm text-destructive">
          Impossible de vérifier vos droits d'accès.
        </p>
      ) : null}
      <FollowUpFilters<AttendanceStatus | "all">
        query={queryInput}
        status={filters.status}
        placeholder="Rechercher une date (AAAA-MM-JJ)"
        statusLabel="Filtrer l'assiduité par statut"
        statusOptions={[
          { value: "all", label: "Tous les statuts" },
          { value: "present", label: "Présent" },
          { value: "late", label: "En retard" },
          { value: "absent", label: "Absent" },
          { value: "excused", label: "Excusé" },
        ]}
        onQueryChange={setQueryInput}
        onSearch={() => onFiltersChange({ attendanceQuery: queryInput.trim(), attendancePage: 1 })}
        onStatusChange={(status) =>
          onFiltersChange({ attendanceStatus: status, attendancePage: 1 })
        }
      />
      {attendance.meta.total === 0 ? (
        <p className="text-sm text-muted-foreground">
          Aucune séance renseignée pour cet apprenant.
        </p>
      ) : (
        <ul className="space-y-2">
          {attendance.data.map((entry) => (
            <AttendanceEntry key={`${entry.date}-${entry.markedAt}`} entry={entry} />
          ))}
        </ul>
      )}
      <PaginationBar
        page={attendance.meta.currentPage}
        lastPage={attendance.meta.lastPage}
        total={attendance.meta.total}
        onPageChange={(page) => onFiltersChange({ attendancePage: page })}
      />
    </FollowUpCard>
  );
}
