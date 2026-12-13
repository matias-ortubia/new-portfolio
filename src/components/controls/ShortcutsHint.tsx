"use client";

import { useTranslations } from "next-intl";
import { SHORTCUTS_TOGGLE_EVENT } from "./keyboardShortcuts/KeyboardShortcuts";
import styles from "./controls.module.css";

// Botón discreto del panel lateral: avisa que existen atajos y abre la ayuda.
export default function ShortcutsHint() {
  const t = useTranslations("shortcuts");

  return (
    <button
      type="button"
      className={styles.button}
      aria-haspopup="dialog"
      onClick={() => window.dispatchEvent(new Event(SHORTCUTS_TOGGLE_EVENT))}
    >
      <span className={styles.value}>?</span> {t("hint")}
    </button>
  );
}
