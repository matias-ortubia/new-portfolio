import { getTranslations } from "next-intl/server";
import CopyEmail from "@/components/sections/copyEmail/CopyEmail";
import { site } from "@/data/site";
import styles from "./SocialLinks.module.css";

const items = [
  { label: "GitHub", href: site.links.github },
  { label: "LinkedIn", href: site.links.linkedin },
  { label: "Mail", href: site.links.email },
] as const;

export default async function SocialLinks() {
  const t = await getTranslations("contact");

  return (
    <ul className={styles.list}>
      {items.map((item) => (
        <li key={item.label}>
          <a
            href={item.href}
            className={styles.link}
            {...(item.href.startsWith("http")
              ? { target: "_blank", rel: "noopener noreferrer" }
              : {})}
          >
            {item.label} <span aria-hidden="true">↗</span>
          </a>
          {item.href.startsWith("mailto:") && (
            <>
              {" "}
              <CopyEmail
                floating
                address={item.href.replace("mailto:", "")}
                labels={{ copy: t("copy"), copied: t("copied") }}
              />
            </>
          )}
        </li>
      ))}
    </ul>
  );
}
