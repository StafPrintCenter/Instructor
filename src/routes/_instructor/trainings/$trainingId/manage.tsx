import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { EmptyState } from "@/components/shared";
import {
  ManageHeader,
  ManageSkeleton,
  ModuleCard,
} from "@/components/pages/trainings/detail/manage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { contentStatusLabels } from "@/data/content";
import { useModulesList } from "@/stores/useModulesStore";
import { useLessonsByModules } from "@/stores/useLessonsStore";
import { useInstructorTrainingOverview } from "@/stores/useTrainingsStore";
import { SITE } from "@/data/site";
import { useDynamicPageMetadata } from "@/hooks/useDynamicPageMetadata";

export const Route = createFileRoute("/_instructor/trainings/$trainingId/manage")({
  validateSearch: (
    search: Record<string, unknown>,
  ): Partial<{ query: string; moduleStatus: string; lessonStatus: string }> => ({
    query: typeof search.query === "string" ? search.query : undefined,
    moduleStatus: typeof search.moduleStatus === "string" ? search.moduleStatus : undefined,
    lessonStatus: typeof search.lessonStatus === "string" ? search.lessonStatus : undefined,
  }),
  head: () => ({
    meta: [
      { title: `${SITE.tool} - Contenu de la formation | ${SITE.name}` },
      {
        name: "description",
        content: "Organisez les modules, les leçons, les quiz et les exercices de votre formation.",
      },
    ],
  }),
  component: ContentPage,
});

function ContentPage() {
  const { trainingId } = Route.useParams();
  const search = Route.useSearch();
  const filters = {
    query: search.query ?? "",
    moduleStatus: search.moduleStatus ?? "all",
    lessonStatus: search.lessonStatus ?? "all",
  };
  const navigate = Route.useNavigate();
  const [queryInput, setQueryInput] = useState(filters.query);
  useEffect(() => setQueryInput(filters.query), [filters.query]);

  const { overview, isLoading: isOverviewLoading } = useInstructorTrainingOverview(trainingId);
  useDynamicPageMetadata(
    overview ? `${SITE.tool} - Contenu : ${overview.data.title} | ${SITE.name}` : undefined,
    overview
      ? `Organisez les modules, les leçons, les quiz et les exercices de la formation ${overview.data.title}.`
      : undefined,
  );
  const contentStatusValues = ["draft", "pending_review", "published", "rejected"];
  const moduleStatus = contentStatusValues.includes(filters.moduleStatus)
    ? (filters.moduleStatus as "draft" | "pending_review" | "published" | "rejected")
    : undefined;
  const lessonStatus = contentStatusValues.includes(filters.lessonStatus)
    ? (filters.lessonStatus as "draft" | "pending_review" | "published" | "rejected")
    : undefined;
  const { modules, isLoading: isModulesLoading } = useModulesList(trainingId, {
    query: filters.query || undefined,
    status: moduleStatus,
  });
  const { lessonsByModule, isLoading: isLessonsLoading } = useLessonsByModules(
    modules.map((m) => m.id),
    {
      query: filters.query || undefined,
      status: lessonStatus,
    },
  );

  if (isOverviewLoading || isModulesLoading || !overview) return <ManageSkeleton />;

  return (
    <div className="space-y-8">
      <ManageHeader
        training={overview.data}
        trainingId={trainingId}
        modulesCount={modules.length}
      />

      <div className="flex flex-col gap-3 sm:flex-row">
        <form
          className="flex flex-1 gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            void navigate({ search: (previous) => ({ ...previous, query: queryInput.trim() }) });
          }}
        >
          <Input
            aria-label="Rechercher un module ou une leçon"
            className="min-w-0 flex-1"
            placeholder="Titre d'un module ou d'une leçon"
            value={queryInput}
            onChange={(event) => setQueryInput(event.target.value)}
          />
          <Button type="submit">
            <Search className="size-4" /> Rechercher
          </Button>
        </form>
        <Select
          value={filters.moduleStatus}
          onValueChange={(moduleStatus) =>
            void navigate({ search: (previous) => ({ ...previous, moduleStatus }) })
          }
        >
          <SelectTrigger className="sm:w-56">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous les statuts des modules</SelectItem>
            {Object.entries(contentStatusLabels).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={filters.lessonStatus}
          onValueChange={(lessonStatus) =>
            void navigate({ search: (previous) => ({ ...previous, lessonStatus }) })
          }
        >
          <SelectTrigger className="sm:w-56">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous les statuts des leçons</SelectItem>
            {Object.entries(contentStatusLabels).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {modules.length === 0 ? (
        <EmptyState title="Aucun module" description="Commencez par créer un module." />
      ) : null}

      <div className="space-y-4">
        {modules.map((m, index) => (
          <ModuleCard
            key={m.id}
            trainingId={trainingId}
            instructorId={
              overview.data.instructors.find((instructor) => instructor.isMe)?.instructorId
            }
            module={m}
            index={index}
            lessons={lessonsByModule[m.id] ?? []}
            isLessonsLoading={isLessonsLoading}
          />
        ))}
      </div>
    </div>
  );
}
