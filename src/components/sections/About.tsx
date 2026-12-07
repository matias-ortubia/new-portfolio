import { getTranslations } from "next-intl/server";
import Panel from "@/components/panel/Panel";
import Reveal from "@/components/motion/Reveal";
import styles from "./sections.module.css";

export default async function About() {
  const t = await getTranslations("about");

  return (
    <Panel id="about" title={t("title")} kana={t("kana")} spy>
      <Reveal>
        <div className={styles.prose}>
          <p>{t("p1")}</p>
          <p>{t("p2")}</p>
          <p>{t("p3")}</p>
        </div>
      </Reveal>
    </Panel>
  );
}
