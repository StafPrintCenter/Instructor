export type InstructorGlobalSearchType =
  | "training"
  | "module"
  | "lesson"
  | "student"
  | "submission"
  | "session"
  | "community_post"
  | "community_report";

export interface APIInstructorGlobalSearchResult {
  type: InstructorGlobalSearchType;
  label: string;
  id: string;
  title: string;
  description: string;
  href: string;
}
