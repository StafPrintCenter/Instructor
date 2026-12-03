import { ArrowLeft } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { PageHeader } from "@/components/site";
import { Button } from "@/components/ui/button";

interface AccessPageHeaderProps {
  trainingId: string;
  trainingTitle?: string;
}

export function AccessPageHeader({ trainingId, trainingTitle }: AccessPageHeaderProps) {
  return (
    <PageHeader
      eyebrow="Pédagogie"
      title="Mon rôle et mes accès"
      description={trainingTitle ?? "Droits associés à cette formation"}
      actions={
        <Button asChild variant="outline" size="sm">
          <Link to="/trainings/$trainingId" params={{ trainingId }}>
            <ArrowLeft className="size-4" /> Retour à la formation
          </Link>
        </Button>
      }
    />
  );
}
