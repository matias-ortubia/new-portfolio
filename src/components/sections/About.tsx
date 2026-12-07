import { getTranslations } from "next-intl/server";
import Reveal from "@/components/Reveal";
import styles from "./PlaceholderSection.module.css";

export default async function About() {
  const t = await getTranslations("about");

  return (
    <section id="about" className={styles.section}>
      <div className="container">
        <Reveal>
          <h2 className={styles.title}>{t("title")}</h2>
          <p className={styles.body}>{t("body")}</p>
        </Reveal>
      </div>
    </section>
  );
}
