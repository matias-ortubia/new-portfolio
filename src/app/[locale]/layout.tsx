import type { Metadata } from "next";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Analytics } from "@vercel/analytics/next";
import "@fontsource-variable/jetbrains-mono";
import "@fontsource/m-plus-1-code/400.css";
import "@fontsource/m-plus-1-code/500.css";
import { routing } from "@/i18n/routing";
import { site } from "@/data/site";
import { siteUrl } from "@/lib/siteUrl";
import KeyboardShortcuts from "@/components/controls/keyboardShortcuts/KeyboardShortcuts";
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

export const dynamicParams = false;

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

// Formato que espera Open Graph (idioma_PAÍS).
const OG_LOCALES: Record<string, string> = {
  es: "es_AR",
  en: "en_US",
  ja: "ja_JP",
};

export async function generateMetadata({
  params,
}: Pick<Props, "params">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });

  // Una imagen por idioma: /public/og-es.png, og-en.png, og-ja.png.
  const image = `/og-${locale}.png`;
  const languages = Object.fromEntries(
    routing.locales.map((l) => [l, `/${l}`]),
  );

  return {
    metadataBase: new URL(siteUrl),
    title: t("title"),
    description: t("description"),
    verification: process.env.GOOGLE_SITE_VERIFICATION
      ? { google: process.env.GOOGLE_SITE_VERIFICATION }
      : undefined,
    alternates: {
      canonical: `/${locale}`,
      languages: { ...languages, "x-default": `/${routing.defaultLocale}` },
    },
    openGraph: {
      type: "website",
      url: `/${locale}`,
      siteName: site.name,
      title: t("title"),
      description: t("description"),
      locale: OG_LOCALES[locale],
      alternateLocale: routing.locales
        .filter((l) => l !== locale)
        .map((l) => OG_LOCALES[l]),
      images: [{ url: image, width: 1200, height: 630, alt: t("title") }],
    },
    twitter: {
      card: "summary_large_image",
      title: t("title"),
      description: t("description"),
      images: [{ url: image, alt: t("title") }],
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
          <KeyboardShortcuts />
        </NextIntlClientProvider>
        <Analytics />
      </body>
    </html>
  );
}
