"use client";

import { useLocale, useTranslations } from "next-intl";
import { routing } from "@/i18n/routing";
import { usePathname, useRouter } from "@/i18n/navigation";
import styles from "./controls.module.css";

// Etiquetas fijas (no traducidas): cada persona reconoce su idioma.
const labels: Record<string, { text: string; lang: string }> = {
  es: { text: "es", lang: "es" },
  en: { text: "en", lang: "en" },
  ja: { text: "日本語", lang: "ja" },
};

export default function LocaleSwitcher() {
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const t = useTranslations("controls");

  return (
    <div className={styles.group} role="group" aria-label={t("switchLanguage")}>
      {routing.locales.map((loc) => (
        <button
          key={loc}
          type="button"
          lang={labels[loc]?.lang}
          className={styles.button}
          aria-pressed={loc === locale}
          onClick={() => {
            if (loc !== locale) router.replace(pathname, { locale: loc, scroll: false });
          }}
        >
          {labels[loc]?.text ?? loc}
        </button>
      ))}
    </div>
  );
}
