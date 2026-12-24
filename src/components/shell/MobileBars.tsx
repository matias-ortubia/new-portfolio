import { getTranslations } from "next-intl/server";
import { site } from "@/data/site";
import { Link } from "@/i18n/navigation";
import SectionLinks from "@/components/nav/sectionLinks/SectionLinks";
import LocaleSwitcher from "@/components/controls/LocaleSwitcher";
import ThemeToggle from "@/components/controls/ThemeToggle";
import PaletteTrigger from "@/components/controls/PaletteTrigger";
import styles from "./Shell.module.css";

export function MobileTopBar() {
  return (
    <header className={styles.topBar}>
      <Link href="/#home" className={styles.brand}>
        {site.brand}
      </Link>
      <div className={styles.topBarControls}>
        <PaletteTrigger variant="compact" />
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
