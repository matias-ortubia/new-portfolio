import { getTranslations } from "next-intl/server";
import Reveal from "@/components/Reveal";
import styles from "./PlaceholderSection.module.css";

export default async function Experience() {
  const t = await getTranslations("experience");

  return (
    <section id="experience" className={styles.section}>
      <div className="container">
        <Reveal>
          <h2 className={styles.title}>{t("title")}</h2>
          <p className={styles.body}>TODO — este bloque falta de contenido.</p>
        </Reveal>
      </div>
    </section>
  );
}
