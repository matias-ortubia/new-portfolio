"use client";

import { useEffect, useState } from "react";
import styles from "./ThemeToggle.module.css";

type Theme = "dark" | "light";

export default function ThemeToggle() {
  // Bold/dark is the intended default look of the site, so we start there
  // and only switch if the user explicitly picked "light" before.
  const [theme, setTheme] = useState<Theme>("dark");

  useEffect(() => {
    // Reading localStorage has to happen post-mount (it isn't available
    // during SSR), so this intentionally sets state once right after
    // hydration rather than on every render.
    const stored = window.localStorage.getItem("theme") as Theme | null;
    if (stored) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setTheme(stored);
      document.documentElement.dataset.theme = stored;
    }
  }, []);

  function toggle() {
    const next: Theme = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.dataset.theme = next;
    window.localStorage.setItem("theme", next);
  }

  return (
    <button
      type="button"
      onClick={toggle}
      className={styles.toggle}
      aria-label="Toggle color theme"
    >
      {theme === "dark" ? "☀︎" : "☾"}
    </button>
  );
}
