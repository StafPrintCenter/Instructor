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
    </>
  );
}
