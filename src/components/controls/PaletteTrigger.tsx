"use client";

import { useTranslations } from "next-intl";
import { PALETTE_OPEN_EVENT } from "@/components/commandPalette/CommandPalette";
import styles from "./controls.module.css";

// Botón que abre la paleta. "full" (panel lateral): ": comandos".
// "compact" (barra superior del celular): solo ":".
export default function PaletteTrigger({
  variant = "full",
}: {
  variant?: "full" | "compact";
}) {
  const t = useTranslations("commands");

  return (
    <button
      type="button"
      className={variant === "compact" ? styles.compact : styles.button}
      aria-haspopup="dialog"
      // En la versión completa el nombre accesible es el texto visible.
      aria-label={variant === "compact" ? t("openLabel") : undefined}
      onClick={() => window.dispatchEvent(new Event(PALETTE_OPEN_EVENT))}
    >
      <span className={styles.value} aria-hidden="true">
        :
      </span>
      {variant === "full" ? <> {t("open")}</> : null}
    </button>
  );
}
