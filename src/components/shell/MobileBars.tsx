import { getTranslations } from "next-intl/server";
import { site } from "@/data/site";
import SectionLinks from "@/components/nav/SectionLinks";
import LocaleSwitcher from "@/components/controls/LocaleSwitcher";
import ThemeToggle from "@/components/controls/ThemeToggle";
import styles from "./Shell.module.css";

export function MobileTopBar() {
  return (
    <header className={styles.topBar}>
      <a href="#home" className={styles.brand}>
        {site.brand}
      </a>
      <div className={styles.topBarControls}>
        <LocaleSwitcher />
        <ThemeToggle />
      </div>
    </header>
  );
}

export async function MobileBottomBar() {
  const t = await getTranslations("sidebar");

  return (
    <nav className={styles.bottomBar} aria-label={t("sections")}>
      <SectionLinks variant="tabs" />
    </nav>
  );
}
