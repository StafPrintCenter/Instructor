import { useEffect, useState } from "react";
import { Inbox } from "lucide-react";
import { EmptyState } from "@/components/shared";
import { FilePreviewModal } from "@/components/site";
import { SubmissionCard, SubmissionGradeDialog } from "@/components/pages/submissions";
import type { APIInstructorSubmission, SubmissionStatus } from "@/data/submissions";
import type { InstructorPaginationMeta } from "@/data/pagination";
import { PaginationBar } from "@/components/site";
import {
  toInstructorSubmission,
  type APIInstructorStudentSubmission,
  type APIInstructorTrainingStudentDetail,
} from "@/data/training-students";
import { FollowUpFilters } from "./FollowUpFilters";

interface StudentSubmissionsSectionProps {
  student: APIInstructorTrainingStudentDetail;
  submissions: APIInstructorStudentSubmission[];
  meta: InstructorPaginationMeta;
  filters: { query: string; status: SubmissionStatus | "all"; page: number };
  onFiltersChange: (
    filters: Partial<{
      submissionsQuery: string;
      submissionsStatus: SubmissionStatus | "all";
      submissionsPage: number;
    }>,
  ) => void;
}

export function StudentSubmissionsSection({
  student,
  submissions,
  meta,
  filters,
  onFiltersChange,
}: StudentSubmissionsSectionProps) {
  const [toGrade, setToGrade] = useState<APIInstructorSubmission | null>(null);
  const [preview, setPreview] = useState<{ url: string; title: string } | null>(null);
  const [queryInput, setQueryInput] = useState(filters.query);
  useEffect(() => setQueryInput(filters.query), [filters.query]);

  return (
    <section className="space-y-3">
      <h2 className="font-display text-xl">Soumissions ({meta.total})</h2>

      <FollowUpFilters<SubmissionStatus | "all">
        query={queryInput}
        status={filters.status}
        placeholder="Titre de leçon ou contenu de la soumission"
        statusLabel="Filtrer les soumissions par statut"
        statusOptions={[
          { value: "all", label: "Tous les statuts" },
          { value: "submitted", label: "Soumis" },
          { value: "under_review", label: "En cours de correction" },
          { value: "validated", label: "Validé" },
          { value: "rejected", label: "Rejeté" },
        ]}
        onQueryChange={setQueryInput}
        onSearch={() =>
          onFiltersChange({ submissionsQuery: queryInput.trim(), submissionsPage: 1 })
        }
        onStatusChange={(status) =>
          onFiltersChange({ submissionsStatus: status, submissionsPage: 1 })
        }
      />

      {meta.total === 0 ? (
        <EmptyState
          icon={<Inbox className="size-6" />}
          title="Aucune soumission"
          description="Cet apprenant n'a encore rendu aucun travail."
        />
      ) : (
        <div className="space-y-4">
          {submissions.map((s) => (
            <SubmissionCard
              key={s.submissionId}
              submission={toInstructorSubmission(student, s)}
              hideStudent
              onGrade={setToGrade}
              onPreview={(url, title) => setPreview({ url, title })}
            />
          ))}
          <PaginationBar
            page={meta.currentPage}
            lastPage={meta.lastPage}
            total={meta.total}
            onPageChange={(page) => onFiltersChange({ submissionsPage: page })}
          />
        </div>
      )}

      <SubmissionGradeDialog submission={toGrade} onClose={() => setToGrade(null)} />
      <FilePreviewModal
        url={preview?.url ?? null}
        title={preview?.title ?? ""}
        onClose={() => setPreview(null)}
      />
    </section>
  );
}
