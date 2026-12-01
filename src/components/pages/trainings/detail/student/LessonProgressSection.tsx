import { useEffect, useState } from "react";
import { Table, TableBody, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PaginationBar } from "@/components/site";
import type { InstructorPaginationMeta } from "@/data/pagination";
import type { APIInstructorStudentLessonProgress } from "@/data/training-students";
import { FollowUpFilters } from "./FollowUpFilters";
import { FollowUpCard } from "./FollowUpCard";
import { LessonProgressRow } from "./LessonProgressRow";

interface LessonProgressSectionProps {
  lessons: APIInstructorStudentLessonProgress[];
  meta: InstructorPaginationMeta;
  filters: {
    query: string;
    status: "not_started" | "in_progress" | "completed" | "all";
    page: number;
  };
  onFiltersChange: (
    filters: Partial<{
      progressQuery: string;
      progressStatus: "not_started" | "in_progress" | "completed" | "all";
      progressPage: number;
    }>,
  ) => void;
}

export function LessonProgressSection({
  lessons,
  meta,
  filters,
  onFiltersChange,
}: LessonProgressSectionProps) {
  const [queryInput, setQueryInput] = useState(filters.query);
  useEffect(() => setQueryInput(filters.query), [filters.query]);

  return (
    <FollowUpCard title={`Progression par leçon (${meta.total})`}>
      <FollowUpFilters<"not_started" | "in_progress" | "completed" | "all">
        query={queryInput}
        status={filters.status}
        placeholder="Titre de la leçon"
        statusLabel="Filtrer la progression par statut"
        statusOptions={[
          { value: "all", label: "Tous les statuts" },
          { value: "not_started", label: "Non commencée" },
          { value: "in_progress", label: "En cours" },
          { value: "completed", label: "Terminée" },
        ]}
        onQueryChange={setQueryInput}
        onSearch={() => onFiltersChange({ progressQuery: queryInput.trim(), progressPage: 1 })}
        onStatusChange={(status) => onFiltersChange({ progressStatus: status, progressPage: 1 })}
      />
      {meta.total === 0 ? (
        <p className="text-sm text-muted-foreground">Aucune activité enregistrée.</p>
      ) : (
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Leçon</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead>Avancement</TableHead>
                <TableHead>Meilleur score</TableHead>
                <TableHead>Dernière activité</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {lessons.map((l) => (
                <LessonProgressRow key={l.lessonId} lesson={l} />
              ))}
            </TableBody>
          </Table>
        </div>
      )}
      <PaginationBar
        page={meta.currentPage}
        lastPage={meta.lastPage}
        total={meta.total}
        onPageChange={(page) => onFiltersChange({ progressPage: page })}
      />
    </FollowUpCard>
  );
}
