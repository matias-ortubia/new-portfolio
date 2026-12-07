"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import LocaleSwitcher from "./LocaleSwitcher";
import ThemeToggle from "./ThemeToggle";
import styles from "./Nav.module.css";

// Order here drives both the pill order and which section ids the
// scroll-spy observer watches. Keep it in sync with the <section id="..">
// elements rendered on the page.
const SECTION_IDS = [
  "home",
  "about",
  "skills",
  "experience",
  "projects",
  "contact",
] as const;

export default function Nav() {
  const t = useTranslations("nav");
  const [active, setActive] = useState<string>("home");

  useEffect(() => {
    const sections = SECTION_IDS.map((id) => document.getElementById(id)).filter(
      (el): el is HTMLElement => el !== null,
    );

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        // Pick the entry closest to the top of the viewport among the
        // ones currently intersecting, so the "active" pill tracks
        // whichever section is most in view during a normal scroll —
        // no extra logic needed for clicks, since clicking scrolls
        // into that same section and the observer just follows along.
        const visible = entries.filter((entry) => entry.isIntersecting);
        if (visible.length > 0) {
          setActive(visible[0].target.id);
        }
      },
      { rootMargin: "-40% 0px -50% 0px", threshold: 0 },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <header className={styles.topBar}>
        <a href="#home" className={styles.brand}>
          matias.dev
        </a>
        <div className={styles.topBarControls}>
          <LocaleSwitcher />
          <ThemeToggle />
        </div>
      </header>

      <nav className={styles.sectionNav} aria-label="Section navigation">
        {SECTION_IDS.map((id) => (
          <a
            key={id}
            href={`#${id}`}
            className={`${styles.pill} ${active === id ? styles.pillActive : ""}`}
          >
            {t(id)}
          </a>
        ))}
      </nav>
    </>
  );
}
