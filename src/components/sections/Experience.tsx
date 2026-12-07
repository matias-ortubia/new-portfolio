import { getTranslations } from "next-intl/server";
import Panel from "@/components/panel/Panel";
import Reveal from "@/components/motion/Reveal";
import styles from "./sections.module.css";

export default async function Experience() {
  const t = await getTranslations("experience");
  const bullets = t.raw("entry.bullets") as string[];

  return (
    <Panel id="experience" title={t("title")} kana={t("kana")} spy>
      <Reveal>
        <article>
          <div className={styles.entryHead}>
            <h3 className={styles.entryRole}>{t("entry.role")}</h3>
            <span className={styles.entryCompany}>{t("entry.company")}</span>
          </div>
          <p className={styles.entryPeriod}>{t("entry.period")}</p>
          <ul className={styles.bullets}>
            {bullets.map((bullet) => (
              <li key={bullet}>{bullet}</li>
            ))}
          </ul>
        </article>
      </Reveal>
    </Panel>
  );
}
