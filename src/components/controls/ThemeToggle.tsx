"use client";

import { useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";
import { getTheme, toggleTheme, type Theme } from "@/lib/theme";
import styles from "./controls.module.css";

// El tema vive en document.documentElement.dataset.theme (lo setea un script
// inline antes de pintar, para que no haya parpadeo). Acá solo lo leemos.
function subscribe(callback: () => void) {
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  return () => observer.disconnect();
}

const getSnapshot = getTheme;

const getServerSnapshot = (): Theme => "dark";

export default function ThemeToggle() {
  const t = useTranslations("controls");
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={styles.button}
      aria-label={`${t("theme")}: ${t(theme)}. ${t("switchTheme")}`}
    >
      {t("theme")}: <span className={styles.value}>{t(theme)}</span>
    </button>
  );
}
