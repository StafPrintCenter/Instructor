import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { BookOpen } from "lucide-react";
import { EmptyState } from "@/components/shared";
import { ListSearchBar } from "@/components/site";
import { useInstructorTrainingsList } from "@/stores/useTrainingsStore";
import {
  TrainingCardActions,
  TrainingCardHeader,
  TrainingCardMeta,
  TrainingsListError,
  TrainingsListSkeleton,
} from "./";

interface TrainingListFilters extends Record<string, string | number | undefined> {
  query: string;
  sortBy: "alpha" | "date" | "assigned";
  sortDir: "asc" | "desc";
}

interface TrainingsListItemProps {
  filters: TrainingListFilters;
  onFiltersChange: (filters: Partial<TrainingListFilters>) => void;
}

export function TrainingsListItem({ filters, onFiltersChange }: TrainingsListItemProps) {
  const [queryInput, setQueryInput] = useState(filters.query);
  useEffect(() => setQueryInput(filters.query), [filters.query]);

  const {
    items: trainings,
    isLoading,
    isError,
    refetch,
  } = useInstructorTrainingsList({ ...filters });

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row">
        <ListSearchBar
          value={queryInput}
          placeholder="Rechercher une formation, un thème"
          onChange={setQueryInput}
          onSearch={() => onFiltersChange({ query: queryInput.trim() })}
          className="sm:flex-1"
        />
        <div className="flex gap-2">
          <div className="w-full sm:w-44">
            <Label htmlFor="training-list-sort" className="sr-only">
              Trier les formations
            </Label>
            <Select
              value={filters.sortBy}
              onValueChange={(sortBy: TrainingListFilters["sortBy"]) => onFiltersChange({ sortBy })}
            >
              <SelectTrigger id="training-list-sort">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="assigned">Date d'affectation</SelectItem>
                <SelectItem value="alpha">Ordre alphabétique</SelectItem>
                <SelectItem value="date">Date de début</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Select
            value={filters.sortDir}
            onValueChange={(sortDir: TrainingListFilters["sortDir"]) =>
              onFiltersChange({ sortDir })
            }
          >
            <SelectTrigger className="w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="asc">Croissant</SelectItem>
              <SelectItem value="desc">Décroissant</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      {isLoading ? (
        <TrainingsListSkeleton />
      ) : isError ? (
        <TrainingsListError onRetry={() => refetch()} />
      ) : trainings.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="size-6" />}
          title="Aucune formation assignée"
          description="Aucune formation ne correspond à ces filtres."
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {trainings.map((t) => (
            <Card
              key={t.trainingId}
              className="overflow-hidden border-border/70 transition-shadow hover:shadow-(--shadow-lift)"
            >
              <div
                className="h-1.5 w-full"
                style={{ backgroundColor: t.trainingCoverColor || "var(--primary)" }}
              />
              <CardContent className="space-y-4 p-5">
                <TrainingCardHeader training={t} />
                <p className="text-sm text-muted-foreground">{t.trainingShort}</p>
                <TrainingCardMeta training={t} />
                <TrainingCardActions trainingId={t.trainingId} />
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
