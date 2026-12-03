import { AlertTriangle, CalendarCheck, Eye, Mail, RefreshCw, Users } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { PaginationBar } from "@/components/site";
import { UserAvatar } from "@/components/site/UserAvatar";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { APIInstructorTrainingOverview } from "@/data/trainings";
import { formatDate } from "@/lib/date-time";
import type { TrainingStudentsTableFilters } from "./types";
import { getPaymentStatusBadgeClass, getPaymentStatusLabel } from "@/data/trainings";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

function PaymentBadge({ status }: { status: string | null | undefined }) {
  return (
    <Badge
      variant="outline"
      className={cn("border font-medium", getPaymentStatusBadgeClass(status))}
    >
      {getPaymentStatusLabel(status)}
    </Badge>
  );
}

interface StudentsTableContentProps {
  trainingId: string;
  students: APIInstructorTrainingOverview["students"];
  filters: TrainingStudentsTableFilters;
  canViewContactDetails: boolean;
  canViewFinancialData: boolean;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  onPageChange: (page: number) => void;
  onMarkAttendance: (enrollmentId: string, name: string) => void;
}

export function StudentsTableContent({
  trainingId,
  students,
  filters,
  canViewContactDetails,
  canViewFinancialData,
  isLoading,
  isError,
  onRetry,
  onPageChange,
  onMarkAttendance,
}: StudentsTableContentProps) {
  if (isError) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed p-6 text-center">
        <AlertTriangle className="size-6 text-destructive" />
        <p className="text-sm text-muted-foreground">Impossible de charger les apprenants.</p>
        <Button variant="outline" size="sm" onClick={onRetry}>
          <RefreshCw className="size-4" /> Réessayer
        </Button>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-3 py-4" aria-label="Chargement des apprenants">
        <div className="h-10 animate-pulse rounded-lg bg-muted" />
        <div className="h-10 animate-pulse rounded-lg bg-muted" />
        <div className="h-10 animate-pulse rounded-lg bg-muted" />
      </div>
    );
  }

  if (students.data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <Users className="size-12 text-muted-foreground/40" />
        <p className="mt-3 text-sm font-medium text-muted-foreground">
          {filters.query
            ? "Aucun apprenant ne correspond à cette recherche."
            : "Aucun apprenant n'est encore inscrit à cette formation."}
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Apprenant</TableHead>
              {canViewFinancialData ? <TableHead>Paiement</TableHead> : null}
              <TableHead>Progression</TableHead>
              <TableHead>Assiduité</TableHead>
              <TableHead>Dernière activité</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {students.data.map((student) => {
              const fullName =
                `${student.firstName ?? ""} ${student.lastName ?? ""}`.trim() || "Apprenant";

              return (
                <TableRow key={student.enrollmentId}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <UserAvatar
                        name={fullName}
                        photo={student.photo}
                        className="size-10 border border-border"
                        fallbackClassName="bg-primary/10 text-xs font-semibold text-primary"
                      />
                      <div className="space-y-0.5">
                        <Link
                          to="/students/$studentId"
                          params={{ studentId: student.studentId }}
                          className="text-sm font-medium leading-none hover:underline"
                        >
                          {fullName}
                        </Link>
                        {canViewContactDetails && student.email ? (
                          <p className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Mail className="size-3" />
                            {student.email}
                          </p>
                        ) : null}
                      </div>
                    </div>
                  </TableCell>
                  {canViewFinancialData ? (
                    <TableCell>
                      <PaymentBadge status={student.paymentStatus} />
                    </TableCell>
                  ) : null}
                  <TableCell className="min-w-35">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium">{student.progress ?? 0}%</span>
                      </div>
                      <Progress value={student.progress ?? 0} className="h-1.5" />
                    </div>
                  </TableCell>
                  <TableCell>
                    {student.attendance !== null ? (
                      <span className="text-xs font-medium">{student.attendance}%</span>
                    ) : (
                      <span className="text-xs text-muted-foreground">-</span>
                    )}
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {student.lastActivityAt
                      ? formatDate(student.lastActivityAt)
                      : "Jamais connecté"}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-1.5">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onMarkAttendance(student.enrollmentId, fullName)}
                      >
                        <CalendarCheck className="size-4" /> Assiduité
                      </Button>
                      <Button asChild size="sm" variant="soft">
                        <Link
                          to="/trainings/$trainingId/students/$studentId"
                          params={{ trainingId, studentId: student.studentId }}
                        >
                          <Eye className="size-4" /> Suivi & soumissions
                        </Link>
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
      <PaginationBar
        page={students.meta.currentPage}
        lastPage={students.meta.lastPage}
        total={students.meta.total}
        onPageChange={onPageChange}
      />
    </>
  );
}
