import type { SubmissionStatus } from "@/data/submissions";

export interface TrainingSubmissionsFilters {
  status: SubmissionStatus | "all";
  studentId: string;
  query: string;
  from: string;
  to: string;
  sortDir: "asc" | "desc";
  page: number;
}

export type TrainingSubmissionsFilterUpdate = Partial<{
  status: SubmissionStatus | undefined;
  studentId: string;
  query: string;
  from: string;
  to: string;
  sortDir: "asc" | "desc";
  page: number;
}>;
