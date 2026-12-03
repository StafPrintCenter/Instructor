import { getInstructorRoleConfig } from "@/data/trainings";
import type { InstructorTrainingRole } from "@/data/trainings";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

interface AccessSummaryProps {
  trainingTitle: string;
  role: InstructorTrainingRole;
}

export function AccessSummary({ trainingTitle, role }: AccessSummaryProps) {
  const roleConfig = getInstructorRoleConfig(role);

  return (
    <Card className="border-primary/20 bg-primary/5">
      <CardContent className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <p className="font-medium">{trainingTitle}</p>
          <p className="text-sm text-muted-foreground">
            Votre rôle est défini pour cette formation et peut être différent sur une autre.
          </p>
        </div>
        <Badge variant={roleConfig.variant}>{roleConfig.label}</Badge>
      </CardContent>
    </Card>
  );
}
