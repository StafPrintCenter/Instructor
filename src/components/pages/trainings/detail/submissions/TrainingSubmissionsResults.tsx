import { useState } from "react";
import { AlertTriangle, Inbox, RefreshCw } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { EmptyState } from "@/components/shared";
import { FilePreviewModal } from "@/components/site/FilePreviewModal";
import { PaginationBar } from "@/components/site";
import { SubmissionCard, SubmissionGradeDialog } from "@/components/pages/submissions";
import { Button } from "@/components/ui/button";
import type { APIInstructorStudentListItem } from "@/data/students";
import type { APIInstructorSubmission } from "@/data/submissions";
import type { InstructorPaginationMeta } from "@/data/pagination";

interface TrainingSubmissionsResultsProps {
  trainingId: string;
  students: APIInstructorStudentListItem[];
  isStudentsLoading: boolean;
  items: APIInstructorSubmission[];
  meta: InstructorPaginationMeta | null;
  isSubmissionsLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  onPageChange: (page: number) => void;
}

export function TrainingSubmissionsResults({
  trainingId,
  students,
  isStudentsLoading,
  items,
  meta,
  isSubmissionsLoading,
  isError,
  onRetry,
  onPageChange,
}: TrainingSubmissionsResultsProps) {
  const [toGrade, setToGrade] = useState<APIInstructorSubmission | null>(null);
  const [preview, setPreview] = useState<{ url: string; title: string } | null>(null);

  return (
    <>
      {isStudentsLoading ? (
        <div className="h-28 animate-pulse rounded-lg bg-muted" />
      ) : students.length === 0 ? (
        <EmptyState
          icon={<Inbox className="size-6" />}
          title="Aucun apprenant inscrit"
          description="Les soumissions apparaîtront dès que des apprenants seront inscrits à cette formation."
        />
      ) : isSubmissionsLoading ? (
        <div className="space-y-4">
          <div className="h-28 animate-pulse rounded-lg bg-muted" />
          <div className="h-28 animate-pulse rounded-lg bg-muted" />
          <div className="h-28 animate-pulse rounded-lg bg-muted" />
        </div>
      ) : isError ? (
        <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed p-8 text-center">
          <AlertTriangle className="size-6 text-destructive" />
          <p className="text-sm text-muted-foreground">
            Impossible de charger toutes les soumissions.
          </p>
          <Button variant="outline" size="sm" onClick={onRetry}>
            <RefreshCw className="size-4" /> Réessayer
          </Button>
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Inbox className="size-6" />}
          title="Aucune soumission"
          description="Aucun travail ne correspond à ces filtres."
        />
      ) : (
        <div className="space-y-4">
          {items.map((submission) => (
            <SubmissionCard
              key={submission.id}
              submission={submission}
              onGrade={setToGrade}
              onPreview={(url, title) => setPreview({ url, title })}
              renderStudent={(item) => (
                <Link
                  to="/trainings/$trainingId/students/$studentId"
                  params={{ trainingId, studentId: item.studentId }}
                  className="font-medium hover:underline"
                >
                  {item.studentName}
                </Link>
              )}
            />
          ))}
          {meta ? (
            <PaginationBar
              page={meta.currentPage}
              lastPage={meta.lastPage}
              total={meta.total}
              onPageChange={onPageChange}
            />
          ) : null}
        </div>
      )}

      <SubmissionGradeDialog submission={toGrade} onClose={() => setToGrade(null)} />
      <FilePreviewModal
        url={preview?.url ?? null}
        title={preview?.title ?? ""}
        onClose={() => setPreview(null)}
      />
    </>
  );
}
