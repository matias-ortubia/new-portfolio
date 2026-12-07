import { getTranslations } from "next-intl/server";
import Panel from "@/components/panel/Panel";
import Reveal from "@/components/motion/Reveal";
import { skillGroups } from "@/data/skills";
import styles from "./sections.module.css";

export default async function Skills() {
  const t = await getTranslations("skills");

  return (
    <Panel id="skills" title={t("title")} kana={t("kana")} spy>
      <Reveal>
        <div className={styles.skillGrid}>
          {skillGroups.map((group) => (
            <div key={group.key}>
              <h3 className={styles.groupTitle}>{t(group.key)}</h3>
              <ul className={styles.muted}>
                {group.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Reveal>
    </Panel>
  );
}
