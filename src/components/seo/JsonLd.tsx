import { getTranslations } from "next-intl/server";
import { site } from "@/data/site";
import { siteUrl } from "@/lib/siteUrl";

// Datos estructurados (schema.org) para buscadores: le dicen a Google que esta
// página es el sitio personal de una persona, con su nombre, rol y perfiles.
// Todo sale de site.ts y de las traducciones, no hay datos duplicados acá.
export default async function JsonLd({ locale }: { locale: string }) {
  const t = await getTranslations({ locale });
  const pageUrl = `${siteUrl}/${locale}`;

  // Solo perfiles públicos (https), nunca el mailto.
  const sameAs = [site.links.github, site.links.linkedin].filter((url) =>
    url.startsWith("https://"),
  );

  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${siteUrl}/#person`,
        name: site.name,
        url: pageUrl,
        jobTitle: t("hero.role"),
        description: t("meta.description"),
        address: {
          "@type": "PostalAddress",
          addressLocality: "Buenos Aires",
          addressCountry: "AR",
        },
        knowsAbout: ["Java", "Spring Boot", "Angular", "React"],
        sameAs,
      },
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        url: pageUrl,
        name: t("meta.title"),
        inLanguage: locale,
        publisher: { "@id": `${siteUrl}/#person` },
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      // El "<" se escapa para que ningún texto pueda cerrar el <script>.
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(graph).replace(/</g, "\\u003c"),
      }}
    />
  );
}
