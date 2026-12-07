"use client";

import { useLocale } from "next-intl";
import { routing } from "@/i18n/routing";
import { usePathname, useRouter } from "@/i18n/navigation";
import styles from "./LocaleSwitcher.module.css";

// Displayed labels stay untranslated on purpose (a Spanish speaker should
// still recognize "EN", and vice versa). Adding "ja" later is just one
// more entry in routing.ts — this component needs no changes.
const labels: Record<string, string> = {
  es: "ES",
  en: "EN",
};

export default function LocaleSwitcher() {
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();

  return (
    <div className={styles.switcher}>
      {routing.locales.map((loc) => (
        <button
          key={loc}
          type="button"
          disabled={loc === locale}
          onClick={() => router.replace(pathname, { locale: loc })}
          className={styles.option}
          aria-current={loc === locale}
        >
          {labels[loc] ?? loc.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
