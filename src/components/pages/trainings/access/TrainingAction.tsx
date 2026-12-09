import type { ReactNode } from "react";
import { useTrainingCapability, type TrainingCapability } from "./useTrainingCapability";

interface TrainingActionProps {
  trainingId: string;
  capability: TrainingCapability | "content.manage";
  children: ReactNode;
  instructorId?: string;
  creatorInstructorId?: string | null;
  enabled?: boolean;
}

export function TrainingAction({
  trainingId,
  capability,
  children,
  instructorId,
  creatorInstructorId,
  enabled = true,
}: TrainingActionProps) {
  const { allowed, isLoading, isError } = useTrainingCapability(trainingId, capability, {
    instructorId,
    creatorInstructorId,
    enabled,
  });

  if (!enabled) return null;
  if (
    capability === "content.manage" &&
    creatorInstructorId != null &&
    instructorId === undefined
  ) {
    return null;
  }
  if (isLoading) return null;
  if (isError) {
    return (
      <span role="alert" className="text-xs text-destructive">
        Impossible de vérifier vos droits d'accès.
      </span>
    );
  }

  return allowed ? children : null;
}
