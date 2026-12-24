import { useTranslations } from "next-intl";
import styles from "./PromptLine.module.css";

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
