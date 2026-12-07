"use client";

import { useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import { sectionIds } from "@/data/site";
import { useActiveSection } from "./ActiveSectionProvider";
import styles from "./SectionLinks.module.css";

// "list": lista vertical con ">" (sidebar). "tabs": pestañas con scroll
// horizontal (barra inferior en mobile).
export default function SectionLinks({ variant }: { variant: "list" | "tabs" }) {
  const t = useTranslations("nav");
  const active = useActiveSection();
  const containerRef = useRef<HTMLUListElement>(null);

  // En la barra mobile, mantener visible la pestaña activa.
  useEffect(() => {
    if (variant !== "tabs") return;
    const container = containerRef.current;
    const item = container?.querySelector<HTMLElement>('[aria-current="location"]');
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
          <a
            href={`#${id}`}
            className={styles.link}
            aria-current={active === id ? "location" : undefined}
          >
            {t(id)}
          </a>
        </li>
      ))}
    </ul>
  );
}
