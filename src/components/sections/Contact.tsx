import { getTranslations } from "next-intl/server";
import Panel from "@/components/panel/Panel";
import Reveal from "@/components/motion/Reveal";
import { site } from "@/data/site";
import CopyEmail from "./copyEmail/CopyEmail";
import ShareButton from "../controls/shareButton/ShareButton";
import styles from "./sections.module.css";

export default async function Contact() {
  const t = await getTranslations("contact");

  return (
    <Panel id="contact" title={t("title")} spy>
      <Reveal>
        <div className={styles.prose}>
          <p>{t("body")}</p>
        </div>
        <ul className={styles.contactList}>
          <li>
            <a
              href={site.links.linkedin}
              target="_blank"
              rel="noopener noreferrer"
            >
              LinkedIn ↗
            </a>
          </li>
          <li>
            <a
              href={site.links.github}
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub ↗
            </a>
          </li>
          <li className={styles.mailRow}>
            <a href={site.links.email}>Mail ↗</a>
            <CopyEmail
              address={site.links.email.replace("mailto:", "")}
              labels={{ copy: t("copy"), copied: t("copied") }}
            />
          </li>
          <li>
            <ShareButton variant="link" />
          </li>
        </ul>
      </Reveal>
    </Panel>
  );
}
