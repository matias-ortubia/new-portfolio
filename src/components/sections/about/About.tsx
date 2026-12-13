import { getTranslations } from "next-intl/server";
import Panel from "@/components/panel/Panel";
import Reveal from "@/components/motion/Reveal";
import { richTags } from "@/components/text/richTags";
import styles from "../sections.module.css";

export default async function About() {
  const t = await getTranslations("about");

  return (
    <Panel id="about" title={t("title")} spy>
      <Reveal>
        <div className={styles.prose}>
          <p>{t.rich("p1", richTags)}</p>
          <p>{t.rich("p2", richTags)}</p>
          <p>{t.rich("p3", richTags)}</p>
        </div>
      </Reveal>
    </Panel>
  );
}
