import { useEffect, useState } from "react";
import { Users } from "lucide-react";
import { EmptyState } from "@/components/shared";
import { ListSearchBar, PaginationBar } from "@/components/site";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useInstructorTrainingsList } from "@/stores/useTrainingsStore";
import { useInstructorStudentsList } from "@/stores/useStudentsStore";
import { StudentsListError, StudentsListSkeleton, StudentsTable } from "./";

interface StudentsListProps {
  filters: { query: string; trainingId: string; page: number };
  onFiltersChange: (filters: Partial<StudentsListProps["filters"]>) => void;
}

export function StudentsListCard({ filters, onFiltersChange }: StudentsListProps) {
  const [queryInput, setQueryInput] = useState(filters.query);
  useEffect(() => setQueryInput(filters.query), [filters.query]);
  const { items: trainings } = useInstructorTrainingsList();
  const { students, meta, isLoading, isError, refetch } = useInstructorStudentsList({
    query: filters.query,
    trainingId: filters.trainingId === "all" ? undefined : filters.trainingId,
    page: filters.page,
  });

  // Si la page courante n'existe plus (ex. liste réduite), on recule à la dernière page
  useEffect(() => {
    if (meta && meta.lastPage >= 1 && filters.page > meta.lastPage)
      onFiltersChange({ page: meta.lastPage });
  }, [meta, filters.page, onFiltersChange]);

  if (isLoading) return <StudentsListSkeleton />;
  if (isError) return <StudentsListError onRetry={() => refetch()} />;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row">
        <ListSearchBar
          value={queryInput}
          placeholder="Nom, e-mail ou téléphone de l'apprenant"
          onChange={setQueryInput}
          onSearch={() => onFiltersChange({ query: queryInput.trim(), page: 1 })}
          className="sm:flex-1"
        />
        <Select
          value={filters.trainingId}
          onValueChange={(trainingId) => onFiltersChange({ trainingId, page: 1 })}
        >
          <SelectTrigger className="sm:w-64">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Toutes les formations</SelectItem>
            {trainings.map((training) => (
              <SelectItem key={training.trainingId} value={training.trainingId}>
                {training.trainingTitle}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {students.length === 0 ? (
        <EmptyState
          icon={<Users className="size-6" />}
          title="Aucun apprenant"
          description="Aucun apprenant ne correspond à ces filtres."
        />
      ) : (
        <StudentsTable students={students} />
      )}

      {students.length > 0 && meta ? (
        <PaginationBar
          page={meta.currentPage}
          lastPage={meta.lastPage}
          total={meta.total}
          onPageChange={(page) => onFiltersChange({ page })}
        />
      ) : null}
    </div>
  );
}
