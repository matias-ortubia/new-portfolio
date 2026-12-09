import type { Metadata } from "next";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import "@fontsource-variable/jetbrains-mono";
import "@fontsource/m-plus-1-code/400.css";
import "@fontsource/m-plus-1-code/500.css";
import { routing } from "@/i18n/routing";
import ThemeScript from "@/components/controls/ThemeScript";
import ActiveSectionProvider from "@/components/nav/ActiveSectionProvider";
import Shell from "@/components/shell/Shell";
import Sidebar from "@/components/shell/Sidebar";
import { MobileBottomBar, MobileTopBar } from "@/components/shell/MobileBars";
import "../globals.css";

type Props = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

// Imagen que se muestra al compartir el link (WhatsApp, LinkedIn, etc.).
const OG_IMAGE = "/og.png";
const OG_ALT = "Matías Ortubia — full stack developer";

export async function generateMetadata({
  params,
}: Pick<Props, "params">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  return {
    title: t("title"),
    description: t("description"),
    openGraph: {
      type: "website",
      title: t("title"),
      description: t("description"),
      locale,
      images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: OG_ALT }],
    },
    twitter: {
      card: "summary_large_image",
      images: [{ url: OG_IMAGE, alt: OG_ALT }],
    },
  };
}

// Aplica el tema guardado antes del primer pintado, para evitar el parpadeo.
const themeScript = `try{var t=localStorage.getItem("theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  return (
    // Sin data-theme fijo: lo manejan el script inicial y el toggle. Si
    // estuviera acá, cada remontaje del layout (cambio de idioma) lo pisaría.
    // El modo oscuro es el valor por defecto del CSS (:root).
    <html lang={locale} suppressHydrationWarning>
      <body>
        <ThemeScript code={themeScript} />
        <NextIntlClientProvider>
          <ActiveSectionProvider>
            <Shell
              sidebar={<Sidebar />}
              mobileTop={<MobileTopBar />}
              mobileBottom={<MobileBottomBar />}
            >
              {children}
            </Shell>
          </ActiveSectionProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
