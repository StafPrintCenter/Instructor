import { createFileRoute } from "@tanstack/react-router";
import {
  AccessContent,
  AccessErrorState,
  AccessLoadingState,
  AccessNotFoundState,
  AccessPageHeader,
} from "@/components/pages/trainings/detail/access";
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

  if (isLoading) {
    return (
      <div className="space-y-6">
        <AccessPageHeader trainingId={trainingId} trainingTitle={trainingTitle} />
        <AccessLoadingState />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="space-y-6">
        <AccessPageHeader trainingId={trainingId} trainingTitle={trainingTitle} />
        <AccessErrorState
          message={
            error instanceof Error
              ? error.message
              : "Impossible de charger votre rôle et vos accès."
          }
          onRetry={() => void refetch()}
        />
      </div>
    );
  }

  if (!access) {
    return (
      <div className="space-y-6">
        <AccessPageHeader trainingId={trainingId} trainingTitle={trainingTitle} />
        <AccessNotFoundState />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <AccessPageHeader trainingId={trainingId} trainingTitle={access.data.trainingTitle} />
      <AccessContent
        trainingTitle={access.data.trainingTitle}
        role={access.data.role}
        capabilities={access.data.capabilities}
      />
    </div>
  );
}
