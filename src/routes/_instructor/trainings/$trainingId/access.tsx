import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  GraduationCap,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { PageHeader } from "@/components/site";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { InstructorTrainingCapabilities } from "@/data/trainings";
import { getInstructorRoleConfig } from "@/data/trainings";
import { SITE } from "@/data/site";
import { useDynamicPageMetadata } from "@/hooks/useDynamicPageMetadata";
import { useInstructorTrainingAccess } from "@/stores/useTrainingsStore";

export const Route = createFileRoute("/_instructor/trainings/$trainingId/access")({
  head: () => ({
    meta: [
      { title: `${SITE.tool} - Mon rôle et mes accès | ${SITE.name}` },
      {
        name: "description",
        content: "Consultez votre rôle et vos droits dans une formation.",
      },
    ],
  }),
  component: TrainingAccessPage,
});

type AccessSectionData = {
  title: string;
  description: string;
  icon: LucideIcon;
  items: { label: string; allowed: boolean }[];
};

function TrainingAccessPage() {
  const { trainingId } = Route.useParams();
  const { access, isLoading, isError, error, refetch } = useInstructorTrainingAccess(trainingId);
  const trainingTitle = access?.data.trainingTitle;

  useDynamicPageMetadata(
    trainingTitle ? `${SITE.tool} - Mes accès : ${trainingTitle} | ${SITE.name}` : undefined,
    trainingTitle
      ? `Consultez vos droits de formateur pour la formation ${trainingTitle}.`
      : undefined,
  );

  const backButton = (
    <Button asChild variant="outline" size="sm">
      <Link to="/trainings/$trainingId" params={{ trainingId }}>
        <ArrowLeft className="size-4" /> Retour à la formation
      </Link>
    </Button>
  );

  const header = (
    <PageHeader
      eyebrow="Pédagogie"
      title="Mon rôle et mes accès"
      description={trainingTitle ?? "Droits associés à cette formation"}
      actions={backButton}
    />
  );

  if (isLoading) {
    return (
      <div className="space-y-6">
        {header}
        <div className="h-28 animate-pulse rounded-xl bg-muted" />
        <div className="grid gap-4 md:grid-cols-2">
          <div className="h-64 animate-pulse rounded-xl bg-muted" />
          <div className="h-64 animate-pulse rounded-xl bg-muted" />
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="space-y-6">
        {header}
        <Card>
          <CardContent className="space-y-4 p-6">
            <p className="text-sm text-destructive">
              {error instanceof Error
                ? error.message
                : "Impossible de charger votre rôle et vos accès."}
            </p>
            <Button variant="outline" onClick={() => void refetch()}>
              Réessayer
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!access) {
    return (
      <div className="space-y-6">
        {header}
        <Card>
          <CardContent className="p-6 text-sm text-muted-foreground">
            Cette formation est introuvable ou n'est plus accessible.
          </CardContent>
        </Card>
      </div>
    );
  }

  const { role, capabilities } = access.data;
  const sections: AccessSectionData[] = [
    {
      title: "Contenu pédagogique",
      description:
        "Les modifications concernent les brouillons et les contenus rejetés créés par un formateur. Le contenu créé par l'administration n'est pas modifiable par les formateurs.",
      icon: BookOpen,
      items: [
        { label: "Consulter les contenus de la formation", allowed: capabilities.content.view },
        { label: "Créer du contenu pédagogique", allowed: capabilities.content.create },
        { label: "Gérer mes propres contenus", allowed: capabilities.content.manageOwnContent },
        {
          label: "Gérer les contenus créés par les autres formateurs",
          allowed: capabilities.content.manageOtherInstructorsContent,
        },
      ],
    },
    {
      title: "Sessions",
      description:
        "La consultation est ouverte aux formateurs affectés; la gestion est réservée au principal.",
      icon: CalendarDays,
      items: [
        { label: "Consulter les sessions", allowed: capabilities.sessions.view },
        {
          label: "Créer, modifier ou supprimer une session et demander son réexamen",
          allowed: capabilities.sessions.manage,
        },
      ],
    },
    {
      title: "Apprenants",
      description: "Les activités pédagogiques restent accessibles aux deux rôles.",
      icon: GraduationCap,
      items: [
        {
          label: "Consulter la progression des apprenants",
          allowed: capabilities.students.viewProgress,
        },
        {
          label: "Consulter leurs coordonnées et informations personnelles",
          allowed: capabilities.students.viewContactDetails,
        },
        {
          label: "Consulter le prix et les données de paiement",
          allowed: capabilities.students.viewFinancialData,
        },
        { label: "Noter les travaux remis", allowed: capabilities.students.gradeSubmissions },
        {
          label: "Ajouter un retour pédagogique sur un quiz",
          allowed: capabilities.students.provideQuizFeedback,
        },
        { label: "Marquer les présences", allowed: capabilities.students.markAttendance },
      ],
    },
    {
      title: "Signalements communautaires",
      description:
        "Les assistants peuvent transmettre un signalement; seul le principal peut le traiter.",
      icon: ShieldCheck,
      items: [
        { label: "Consulter les signalements de la formation", allowed: capabilities.reports.view },
        {
          label: "Transmettre un signalement aux administrateurs",
          allowed: capabilities.reports.escalate,
        },
        { label: "Résoudre un signalement", allowed: capabilities.reports.resolve },
      ],
    },
  ];

  return (
    <div className="space-y-6">
      {header}

      <Card className="border-primary/20 bg-primary/5">
        <CardContent className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <p className="font-medium">{access.data.trainingTitle}</p>
            <p className="text-sm text-muted-foreground">
              Votre rôle est défini pour cette formation et peut être différent sur une autre.
            </p>
          </div>
          <Badge variant={getInstructorRoleConfig(role).variant}>
            {getInstructorRoleConfig(role).label}
          </Badge>
        </CardContent>
      </Card>

      <div className="grid gap-4 xl:grid-cols-2">
        {sections.map((section) => {
          const Icon = section.icon;

          return (
            <Card key={section.title} className="border-border/70">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 font-display text-lg">
                  <Icon className="size-5 text-primary" />
                  {section.title}
                </CardTitle>
                <CardDescription>{section.description}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                {section.items.map((item) => (
                  <div
                    key={item.label}
                    className="flex items-start gap-3 rounded-lg border border-border/70 p-3"
                  >
                    {item.allowed ? (
                      <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600" />
                    ) : (
                      <XCircle className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                    )}
                    <span className="min-w-0 flex-1 text-sm">{item.label}</span>
                    <span
                      className={
                        item.allowed
                          ? "shrink-0 text-xs font-medium text-emerald-700"
                          : "shrink-0 text-xs font-medium text-muted-foreground"
                      }
                    >
                      {item.allowed ? "Autorisé" : "Non autorisé"}
                    </span>
                  </div>
                ))}
              </CardContent>
            </Card>
          );
        })}
      </div>

      <p className="text-xs text-muted-foreground">
        Les autorisations affichées complètent les règles de statut des contenus et des sessions.
        Les vérifications sont aussi appliquées par l'API.
      </p>
    </div>
  );
}
