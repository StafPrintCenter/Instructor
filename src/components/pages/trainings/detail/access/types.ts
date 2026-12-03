import type { InstructorTrainingCapabilities } from "@/data/trainings";
import type { LucideIcon } from "lucide-react";

export interface AccessSectionData {
  title: string;
  description: string;
  icon: LucideIcon;
  items: { label: string; allowed: boolean }[];
}

export type AccessSectionCapabilities = InstructorTrainingCapabilities;
