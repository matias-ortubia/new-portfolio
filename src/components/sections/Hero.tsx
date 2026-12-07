import { getTranslations } from "next-intl/server";
import Reveal from "@/components/Reveal";
import styles from "./Hero.module.css";

export default async function Hero() {
  const t = await getTranslations("hero");

  return (
    <section id="home" className={styles.hero}>
      <div className="container">
        <Reveal>
          <p className={styles.role}>{t("role")}</p>
          <h1 className={styles.name}>{t("name")}</h1>
          <p className={styles.tagline}>{t("tagline")}</p>
          <div className={styles.ctas}>
            <a href="#projects" className={styles.primaryCta}>
              {t("ctaProjects")}
            </a>
            <a
              href="/cv-matias-ortubia.pdf"
              download
              className={styles.secondaryCta}
            >
              {t("ctaCv")}
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
