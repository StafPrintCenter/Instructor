import type { InstructorTrainingCapabilities, InstructorTrainingRole } from "@/data/trainings";
import { AccessPermissions } from "./AccessPermissions";
import { AccessSummary } from "./AccessSummary";

interface AccessContentProps {
  trainingTitle: string;
  role: InstructorTrainingRole;
  capabilities: InstructorTrainingCapabilities;
}

export function AccessContent({ trainingTitle, role, capabilities }: AccessContentProps) {
  return (
    <>
      <AccessSummary trainingTitle={trainingTitle} role={role} />
      <AccessPermissions capabilities={capabilities} />
      <p className="text-xs text-muted-foreground">
        Les autorisations affichées complètent les règles de statut des contenus et des sessions.
        Les vérifications sont aussi appliquées par l'API.
      </p>
    </>
  );
}
