import { getTranslations } from "next-intl/server";
import Panel from "@/components/panel/Panel";
import { site } from "@/data/site";
import styles from "./sections.module.css";

export default async function Hero() {
  const nav = await getTranslations("nav");
  const t = await getTranslations("hero");

  return (
    <Panel id="home" title={nav("home")} titleTag="p" spy defaultActive>
      <div className={styles.hero}>
        <p className={styles.greeting} lang="ja">
          {t("greeting")}
        </p>
        <h1 className={styles.name}>{t("name")}</h1>
        <p className={styles.role}>{t("role")}</p>
        <p className={styles.tagline}>{t("tagline")}</p>
        <div className={styles.actions}>
          <a href="#projects" className={`${styles.button} ${styles.buttonPrimary}`}>
            {t("ctaProjects")}
          </a>
          <a href={site.cvPath} download className={styles.button}>
            {t("ctaCv")}
          </a>
        </div>
      </div>
    </Panel>
  );
}
