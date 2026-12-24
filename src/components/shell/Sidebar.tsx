import { getTranslations } from "next-intl/server";
import Panel from "@/components/panel/Panel";
import SectionLinks from "@/components/nav/sectionLinks/SectionLinks";
import SocialLinks from "@/components/nav/socialLinks/SocialLinks";
import LocaleSwitcher from "@/components/controls/LocaleSwitcher";
import ThemeToggle from "@/components/controls/ThemeToggle";
import ShortcutsHint from "@/components/controls/ShortcutsHint";
import PaletteTrigger from "@/components/controls/PaletteTrigger";
import ShareButton from "../controls/shareButton/ShareButton";
import styles from "./Shell.module.css";

export default async function Sidebar() {
  const t = await getTranslations("sidebar");

  return (
    <div className={styles.sidebarStack}>
      <Panel title={t("sections")} titleTag="p">
        <nav aria-label={t("sections")}>
          <SectionLinks variant="list" />
        </nav>
      </Panel>
      <Panel title={t("links")} titleTag="p">
        <SocialLinks />
      </Panel>
      <Panel title={t("options")} titleTag="p">
        <div className={styles.controlsStack}>
          <LocaleSwitcher />
          <ThemeToggle />
          <PaletteTrigger />
          <ShortcutsHint />
          <ShareButton />
        </div>
      </Panel>
    </div>
  );
}
