import { getFormatter, getTranslations } from "next-intl/server";
import Panel from "@/components/panel/Panel";
import Reveal from "@/components/motion/Reveal";
import { richTags } from "@/components/text/richTags";
import { experience } from "@/data/experience";
import styles from "./sections.module.css";

export default async function Experience() {
  const t = await getTranslations("experience");
  const format = await getFormatter();

  // "2023-09" -> "sept 2023" / "Sep 2023" / "2023年9月", según el idioma.
  // UTC para que la zona horaria no corra el mes.
  const formatMonth = (value: string) => {
    const [year, month] = value.split("-").map(Number);
    return format.dateTime(new Date(Date.UTC(year, month - 1, 1)), {
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    });
  };

  return (
    <Panel id="experience" title={t("title")} spy>
      <Reveal>
        <div className={styles.entries}>
          {experience.map((entry) => {
            const count = (t.raw(`entries.${entry.id}.bullets`) as string[])
              .length;
            return (
              <article key={entry.id}>
                <div className={styles.entryHead}>
                  <h3 className={styles.entryRole}>
                    {t(`entries.${entry.id}.role`)}
                  </h3>
                  <span className={styles.entryCompany}>{entry.company}</span>
                </div>
                <p className={styles.entryPeriod}>
                  <time dateTime={entry.start}>{formatMonth(entry.start)}</time>
                  {" — "}
                  {entry.end ? (
                    <time dateTime={entry.end}>{formatMonth(entry.end)}</time>
                  ) : (
                    t("present")
                  )}
                </p>
                <ul className={styles.bullets}>
                  {Array.from({ length: count }, (_, i) => (
                    <li key={i}>
                      {t.rich(`entries.${entry.id}.bullets.${i}`, richTags)}
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>
      </Reveal>
    </Panel>
  );
}
