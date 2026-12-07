"use client";

import { useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";
import styles from "./controls.module.css";

type Theme = "dark" | "light";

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

const getSnapshot = (): Theme =>
  document.documentElement.dataset.theme === "light" ? "light" : "dark";

const getServerSnapshot = (): Theme => "dark";

export default function ThemeToggle() {
  const t = useTranslations("controls");
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  function toggle() {
    const next: Theme = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      window.localStorage.setItem("theme", next);
    } catch {
      // modo privado o storage bloqueado: el tema igual cambia en esta visita
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      className={styles.button}
      aria-label={t("switchTheme")}
    >
      {t("theme")}: <span className={styles.value}>{t(theme)}</span>
    </button>
  );
}
