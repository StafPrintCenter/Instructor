import { useEffect, useState } from "react";
import { ListSearchBar } from "@/components/site";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { APIInstructorStudentListItem } from "@/data/students";
import {
  SUBMISSION_STATUSES,
  instructorSubmissionStatusLabels,
  type SubmissionStatus,
} from "@/data/submissions";
import type { TrainingSubmissionsFilterUpdate, TrainingSubmissionsFilters } from "./types";

interface TrainingSubmissionsFiltersProps {
  filters: TrainingSubmissionsFilters;
  students: APIInstructorStudentListItem[];
  onFiltersChange: (filters: TrainingSubmissionsFilterUpdate) => void;
}

export function TrainingSubmissionsFilters({
  filters,
  students,
  onFiltersChange,
}: TrainingSubmissionsFiltersProps) {
  const [queryInput, setQueryInput] = useState(filters.query);
  useEffect(() => setQueryInput(filters.query), [filters.query]);

  const changeStatus = (status: SubmissionStatus | "all") =>
    onFiltersChange({ status: status === "all" ? undefined : status, page: 1 });
  const statusOptions: (SubmissionStatus | "all")[] = ["all", ...SUBMISSION_STATUSES];

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-3 lg:flex-row">
        <ListSearchBar
          value={queryInput}
          placeholder="Nom, e-mail ou titre de leçon"
          onChange={setQueryInput}
          onSearch={() => onFiltersChange({ query: queryInput.trim(), page: 1 })}
          className="lg:flex-1"
        />
        <Select
          value={filters.studentId}
          onValueChange={(studentId) => onFiltersChange({ studentId, page: 1 })}
        >
          <SelectTrigger className="lg:w-64">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous les apprenants</SelectItem>
            {students.map((student) => (
              <SelectItem key={student.studentId} value={student.studentId}>
                {student.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={filters.sortDir}
          onValueChange={(sortDir: "asc" | "desc") => onFiltersChange({ sortDir, page: 1 })}
        >
          <SelectTrigger className="lg:w-44">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="desc">Plus récents</SelectItem>
            <SelectItem value="asc">Plus anciens</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="flex flex-wrap items-end gap-3">
        <div className="space-y-1">
          <Label htmlFor="training-submissions-from">À partir du</Label>
          <Input
            id="training-submissions-from"
            type="date"
            value={filters.from}
            onChange={(event) => onFiltersChange({ from: event.target.value, page: 1 })}
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="training-submissions-to">Jusqu'au</Label>
          <Input
            id="training-submissions-to"
            type="date"
            value={filters.to}
            onChange={(event) => onFiltersChange({ to: event.target.value, page: 1 })}
          />
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        {statusOptions.map((status) => (
          <Button
            key={status}
            size="sm"
            variant={filters.status === status ? "accent" : "outline"}
            onClick={() => changeStatus(status)}
          >
            {status === "all" ? "Tous" : instructorSubmissionStatusLabels[status]}
          </Button>
        ))}
      </div>
    </div>
  );
}
