import { BookOpen, CalendarDays, GraduationCap, ShieldCheck } from "lucide-react";
import type { AccessSectionCapabilities, AccessSectionData } from "./types";

export function getAccessSections(capabilities: AccessSectionCapabilities): AccessSectionData[] {
  return [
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
}
