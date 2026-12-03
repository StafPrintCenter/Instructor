import { useEffect, useState } from "react";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ListSearchBar } from "@/components/site";
import type { InstructorTrainingStudentSort, PaymentStatus } from "@/data/trainings";
import type { TrainingStudentsTableFilters } from "./types";

interface StudentsFiltersProps {
  filters: TrainingStudentsTableFilters;
  canViewContactDetails: boolean;
  canViewFinancialData: boolean;
  onFiltersChange: (filters: Partial<TrainingStudentsTableFilters>) => void;
}

export function StudentsFilters({
  filters,
  canViewContactDetails,
  canViewFinancialData,
  onFiltersChange,
}: StudentsFiltersProps) {
  const [search, setSearch] = useState(filters.query);
  useEffect(() => setSearch(filters.query), [filters.query]);

  const updateSort = (value: string) => {
    const nextSort = value as InstructorTrainingStudentSort;
    onFiltersChange({ sortBy: nextSort, sortDir: nextSort === "alpha" ? "asc" : "desc", page: 1 });
  };

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
      <ListSearchBar
        value={search}
        onChange={setSearch}
        onSearch={() => onFiltersChange({ query: search.trim(), page: 1 })}
        placeholder={
          canViewContactDetails
            ? "Rechercher par prénom, nom ou email"
            : "Rechercher par prénom ou nom"
        }
        className="sm:flex-1"
      />
      <div className="flex gap-2">
        <div className="w-full sm:w-44">
          <Label htmlFor="training-students-sort" className="sr-only">
            Trier les apprenants
          </Label>
          <Select value={filters.sortBy} onValueChange={updateSort}>
            <SelectTrigger id="training-students-sort">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="default">Plus récents</SelectItem>
              <SelectItem value="alpha">Ordre alphabétique</SelectItem>
              <SelectItem value="progress">Progression</SelectItem>
              <SelectItem value="date">Date d'inscription</SelectItem>
              <SelectItem value="attendance">Assiduité</SelectItem>
              <SelectItem value="lastActivity">Dernière activité</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="w-32">
          <Label htmlFor="training-students-sort-dir" className="sr-only">
            Ordre de tri
          </Label>
          <Select
            value={filters.sortDir}
            onValueChange={(value: "asc" | "desc") => {
              onFiltersChange({ sortDir: value, page: 1 });
            }}
          >
            <SelectTrigger id="training-students-sort-dir">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="asc">Croissant</SelectItem>
              <SelectItem value="desc">Décroissant</SelectItem>
            </SelectContent>
          </Select>
        </div>
        {canViewFinancialData ? (
          <div className="w-full sm:w-40">
            <Label htmlFor="training-students-payment" className="sr-only">
              Filtrer par paiement
            </Label>
            <Select
              value={filters.paymentStatus}
              onValueChange={(paymentStatus: PaymentStatus | "all") =>
                onFiltersChange({ paymentStatus, page: 1 })
              }
            >
              <SelectTrigger id="training-students-payment">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les paiements</SelectItem>
                <SelectItem value="paid">Payé</SelectItem>
                <SelectItem value="partial">Acompte</SelectItem>
                <SelectItem value="unpaid">Non payé</SelectItem>
              </SelectContent>
            </Select>
          </div>
        ) : null}
      </div>
    </div>
  );
}
