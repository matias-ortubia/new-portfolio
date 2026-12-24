import { useTranslations } from "next-intl";
import styles from "./PromptLine.module.css";

/**
 * Última línea de la página: un prompt de terminal que, al tocarlo, abre la
 * línea de comandos. Es un easter egg: en el celular es la única forma de
 * abrirla (en desktop también están `:` y Ctrl+K).
 */
export default function PromptLine() {
  const t = useTranslations("commands");

  return (
    <button
      type="button"
      className={styles.prompt}
      data-commands-trigger=""
      aria-label={t("promptLabel")}
    >
      <span className={styles.user}>matias@portfolio</span>
      <span className={styles.sep}>:</span>
      <span className={styles.path}>~</span>
      <span className={styles.sep}>$</span>
      <span className={styles.cursor} aria-hidden="true" />
    </button>
  );
}
