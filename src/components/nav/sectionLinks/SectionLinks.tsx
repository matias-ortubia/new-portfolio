"use client";

import { useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { sectionIds } from "@/data/site";
import { useActiveSection } from "../ActiveSectionProvider";
import styles from "./SectionLinks.module.css";

// "list": lista vertical con ">" (sidebar). "tabs": pestañas con scroll
// horizontal (barra inferior en mobile).
export default function SectionLinks({
  variant,
}: {
  variant: "list" | "tabs";
}) {
  const t = useTranslations("nav");
  const active = useActiveSection();
  // Fuera de la home (p. ej. la 404) los links apuntan a la home con el hash.
  const onHome = usePathname() === "/";
  const Anchor = onHome ? "a" : Link;
  const containerRef = useRef<HTMLUListElement>(null);

  // En la barra mobile, mantener visible la pestaña activa.
  useEffect(() => {
    if (variant !== "tabs") return;
    const container = containerRef.current;
    const item = container?.querySelector<HTMLElement>(
      '[aria-current="location"]',
    );
    if (!container || !item) return;
    container.scrollTo({
      left: item.offsetLeft - container.clientWidth / 2 + item.clientWidth / 2,
      behavior: "smooth",
    });
  }, [active, variant]);

  return (
    <ul ref={containerRef} className={styles[variant]}>
      {sectionIds.map((id) => (
        <li key={id}>
          <Anchor
            href={onHome ? `#${id}` : `/#${id}`}
            className={styles.link}
            aria-current={onHome && active === id ? "location" : undefined}
          >
            {t(id)}
          </Anchor>
        </li>
      ))}
    </ul>
  );
}
