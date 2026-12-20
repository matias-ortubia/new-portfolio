import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import NotFound from "@/components/notFound/NotFound";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("notFound");
  return {
    title: t("metaTitle"),
    // Next ya agrega "noindex" a las respuestas 404; acá solo se limpia lo heredado.
    alternates: { canonical: null },
    openGraph: null,
  };
}

export default function LocaleNotFound() {
  return <NotFound />;
}
