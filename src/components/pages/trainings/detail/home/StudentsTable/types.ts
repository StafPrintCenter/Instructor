import type {
  APIInstructorTrainingOverview,
  InstructorTrainingStudentSort,
  PaymentStatus,
} from "@/data/trainings";

export interface TrainingStudentsTableFilters {
  query: string;
  sortBy: InstructorTrainingStudentSort;
  sortDir: "asc" | "desc";
  paymentStatus: PaymentStatus | "all";
  page: number;
}

export interface TrainingStudentsTableProps {
  trainingId: string;
  students: APIInstructorTrainingOverview["students"];
  mainColor: string;
  canViewContactDetails: boolean;
  canViewFinancialData: boolean;
  filters: TrainingStudentsTableFilters;
  onFiltersChange: (filters: Partial<TrainingStudentsTableFilters>) => void;
}
