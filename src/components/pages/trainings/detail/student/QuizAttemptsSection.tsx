import { useEffect, useState } from "react";
import { Table, TableBody, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PaginationBar } from "@/components/site";
import { QuizAttemptFeedbackDialog } from "@/components/pages/trainings/detail/student";
import type { InstructorPaginationMeta } from "@/data/pagination";
import type { APIInstructorStudentQuizAttempt } from "@/data/training-students";
import { FollowUpFilters } from "./FollowUpFilters";
import { FollowUpCard } from "./FollowUpCard";
import { QuizAttemptRow } from "./QuizAttemptRow";
import { useTrainingCapability } from "@/components/access/useTrainingCapability";

interface QuizAttemptsSectionProps {
  trainingId: string;
  attempts: APIInstructorStudentQuizAttempt[];
  studentName: string;
  meta: InstructorPaginationMeta;
  filters: {
    query: string;
    status: "in_progress" | "submitted" | "expired" | "graded" | "all";
    page: number;
  };
  onFiltersChange: (
    filters: Partial<{
      quizAttemptsQuery: string;
      quizAttemptsStatus: "in_progress" | "submitted" | "expired" | "graded" | "all";
      quizAttemptsPage: number;
    }>,
  ) => void;
}

export function QuizAttemptsSection({
  trainingId,
  attempts,
  studentName,
  meta,
  filters,
  onFiltersChange,
}: QuizAttemptsSectionProps) {
  const [feedbackAttemptId, setFeedbackAttemptId] = useState<string | null>(null);
  const { allowed: canProvideFeedback, isError: accessError } = useTrainingCapability(
    trainingId,
    "students.provideQuizFeedback",
  );
  const [queryInput, setQueryInput] = useState(filters.query);
  useEffect(() => setQueryInput(filters.query), [filters.query]);

  return (
    <FollowUpCard title={`Tentatives de quiz (${meta.total})`}>
      {accessError ? (
        <p role="alert" className="text-sm text-destructive">
          Impossible de vérifier vos droits d'accès.
        </p>
      ) : null}
      <FollowUpFilters<"in_progress" | "submitted" | "expired" | "graded" | "all">
        query={queryInput}
        status={filters.status}
        placeholder="Titre de la leçon du quiz"
        statusLabel="Filtrer les tentatives par statut"
        statusOptions={[
          { value: "all", label: "Tous les statuts" },
          { value: "in_progress", label: "En cours" },
          { value: "submitted", label: "Soumise" },
          { value: "expired", label: "Expirée" },
          { value: "graded", label: "Corrigée" },
        ]}
        onQueryChange={setQueryInput}
        onSearch={() =>
          onFiltersChange({ quizAttemptsQuery: queryInput.trim(), quizAttemptsPage: 1 })
        }
        onStatusChange={(status) =>
          onFiltersChange({ quizAttemptsStatus: status, quizAttemptsPage: 1 })
        }
      />
      {meta.total === 0 ? (
        <p className="text-sm text-muted-foreground">Aucune tentative enregistrée.</p>
      ) : (
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Leçon</TableHead>
                <TableHead>Tentative</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead>Score</TableHead>
                <TableHead>Soumise le</TableHead>
                <TableHead>Feedback</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {attempts.map((a) => (
                <QuizAttemptRow
                  key={a.attemptId}
                  attempt={a}
                  canGiveFeedback={canProvideFeedback}
                  onGiveFeedback={() => setFeedbackAttemptId(a.attemptId)}
                />
              ))}
            </TableBody>
          </Table>
        </div>
      )}
      <PaginationBar
        page={meta.currentPage}
        lastPage={meta.lastPage}
        total={meta.total}
        onPageChange={(page) => onFiltersChange({ quizAttemptsPage: page })}
      />

      <QuizAttemptFeedbackDialog
        attemptId={feedbackAttemptId}
        studentName={studentName}
        onClose={() => setFeedbackAttemptId(null)}
      />
    </FollowUpCard>
  );
}
