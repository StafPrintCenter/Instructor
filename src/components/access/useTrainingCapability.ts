import { useInstructorTrainingAccess } from "@/stores/useTrainingsStore";
import type { APIInstructorTrainingAccess } from "@/data/trainings";

export type TrainingCapability =
  | "content.create"
  | "content.manageOwnContent"
  | "content.manageOtherInstructorsContent"
  | "sessions.manage"
  | "students.gradeSubmissions"
  | "students.provideQuizFeedback"
  | "students.markAttendance"
  | "reports.resolve"
  | "reports.escalate";

function hasCapability(
  access: APIInstructorTrainingAccess,
  capability: TrainingCapability,
): boolean {
  const permissions = access.data.capabilities;

  switch (capability) {
    case "content.create":
      return permissions.content.create;
    case "content.manageOwnContent":
      return permissions.content.manageOwnContent;
    case "content.manageOtherInstructorsContent":
      return permissions.content.manageOtherInstructorsContent;
    case "sessions.manage":
      return permissions.sessions.manage;
    case "students.gradeSubmissions":
      return permissions.students.gradeSubmissions;
    case "students.provideQuizFeedback":
      return permissions.students.provideQuizFeedback;
    case "students.markAttendance":
      return permissions.students.markAttendance;
    case "reports.resolve":
      return permissions.reports.resolve;
    case "reports.escalate":
      return permissions.reports.escalate;
  }
}

interface TrainingCapabilityOptions {
  instructorId?: string;
  creatorInstructorId?: string | null;
  enabled?: boolean;
}

export function useTrainingCapability(
  trainingId: string,
  capability: TrainingCapability | "content.manage",
  { instructorId, creatorInstructorId, enabled = true }: TrainingCapabilityOptions = {},
) {
  const { access, isLoading, isError } = useInstructorTrainingAccess(trainingId);
  const allowed =
    !!access &&
    enabled &&
    (capability === "content.manage"
      ? hasCapability(
          access,
          creatorInstructorId != null && creatorInstructorId === instructorId
            ? "content.manageOwnContent"
            : "content.manageOtherInstructorsContent",
        )
      : hasCapability(access, capability));

  return { allowed, isLoading, isError };
}
