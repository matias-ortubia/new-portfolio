"use client";

import { useTranslations } from "next-intl";
import { usePathname } from "next/navigation";
import Panel from "@/components/panel/Panel";
import { Link } from "@/i18n/navigation";
import { sectionIds, site } from "@/data/site";
import styles from "./NotFound.module.css";

// Página 404 en formato de terminal: el "comando" es la URL que se intentó
// abrir y la salida es el error.
export default function NotFound() {
  const t = useTranslations("notFound");
  const nav = useTranslations("nav");
  const path = usePathname();

  return (
    <Panel title="404" titleTag="p" defaultActive>
      <div className={styles.wrap}>
        <p className={styles.command}>
          <span className={styles.prompt}>{site.brand} $</span> cd{" "}
          <span className={styles.path}>{path}</span>
        </p>
        <p className={styles.error} role="alert">
          {t("error", { path })}
        </p>
        <h1 className={styles.code}>404</h1>
        <p className={styles.title}>{t("title")}</p>
        <p className={styles.text}>{t("text")}</p>

        <Link
          href="/"
          className={`${styles.button} ${styles.buttonPrimary}`}
        >
          {t("home")}
        </Link>
      </div>
    </Panel>
  );
}
