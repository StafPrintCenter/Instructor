import { createFileRoute } from "@tanstack/react-router";
import { CharterPage } from "@/components/pages/cgu/Page";
import { SITE } from "@/data/site";

export const Route = createFileRoute("/cgu")({
  head: () => {
    const pageTitle = `Charte d'engagement et CGU ${SITE.tool} - ${SITE.name}`;
    const pageDescription = `Charte d'engagement et Conditions Générales d'Utilisation applicables aux formateurs de ${SITE.name} : gouvernance, propriété des contenus, confidentialité des apprenants, obligations de correction, usage de l'assistant IA et déontologie.`;

    return {
      meta: [
        { title: pageTitle },
        { name: "description", content: pageDescription },
        { property: "og:title", content: pageTitle },
        {
          property: "og:description",
          content: `Les règles qui encadrent l'intervention des formateurs sur ${SITE.tool} de ${SITE.name}.`,
        },
        { property: "og:type", content: "article" },
        { property: "og:url", content: "/charte" },
      ],
      links: [{ rel: "canonical", href: "/charte" }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: `Charte d'engagement et Conditions Générales d'Utilisation - ${SITE.tool}`,
            description: `Règles applicables aux formateurs intervenant sur ${SITE.tool} de ${SITE.name}.`,
            inLanguage: "fr-BJ",
            dateModified: "2026-10-31",
            publisher: {
              "@type": "Organization",
              name: SITE.name,
              description: `${SITE.activity}, centre de formation basé à ${SITE.city}.`,
              telephone: SITE.phone,
              email: SITE.email,
            },
          }),
        },
      ],
    };
  },
  component: CharterPage,
});
