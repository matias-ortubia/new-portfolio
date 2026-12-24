"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { routing } from "@/i18n/routing";
import { usePathname, useRouter } from "@/i18n/navigation";
import { sectionIds, site } from "@/data/site";
import { copyText } from "@/lib/copyText";
import { toggleTheme } from "@/lib/theme";
import { clearStopFocus, stepThroughPage } from "@/lib/stops";
import styles from "./KeyboardShortcuts.module.css";

// Evento para abrir/cerrar la ayuda desde otro componente (el botón del panel lateral).
export const SHORTCUTS_TOGGLE_EVENT = "shortcuts:toggle";

const TOAST_MS = 1500;

export default function KeyboardShortcuts() {
  const t = useTranslations("shortcuts");
  const tNav = useTranslations("nav");
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const titleId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [toast, setToast] = useState("");

  useEffect(() => {
    const toggleHelp = () => {
      const dialog = dialogRef.current;
      if (!dialog) return;
      if (dialog.open) dialog.close();
      else dialog.showModal();
    };

    const showToast = (message: string) => {
      setToast(message);
      clearTimeout(toastTimer.current);
      toastTimer.current = setTimeout(() => setToast(""), TOAST_MS);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      // Nunca pisar combinaciones del navegador ni la escritura con IME.
      if (event.defaultPrevented || event.isComposing || event.repeat) return;
      if (event.ctrlKey || event.metaKey || event.altKey) return;

      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.isContentEditable ||
          ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
      ) {
        return;
      }

      // Con otra ventana abierta (el detalle de un proyecto), no hacer nada.
      const help = dialogRef.current;
      if (document.querySelector("dialog[open]") && !help?.open) return;

      if (event.key === "?") {
        event.preventDefault();
        toggleHelp();
        return;
      }
      // Con la ayuda abierta solo responden "?" y Esc (lo maneja <dialog>).
      if (help?.open) return;

      const key = event.key.toLowerCase();
      const sectionIndex = Number(key);

      if (
        Number.isInteger(sectionIndex) &&
        sectionIndex >= 1 &&
        key.length === 1
      ) {
        const id = sectionIds[sectionIndex - 1];
        if (!id) return;
        event.preventDefault();
        clearStopFocus();
        // Se usa el mismo link del nav, así el scroll y la sección marcada
        // se comportan igual que con un clic.
        const link = document.querySelector<HTMLAnchorElement>(
          `nav a[href="#${id}"]`,
        );
        if (link) link.click();
        else if (document.getElementById(id)) {
          document.getElementById(id)?.scrollIntoView();
        } else router.push(`/#${id}`);
        return;
      }

      switch (key) {
        case "t":
          toggleTheme();
          break;
        case "l": {
          const next =
            routing.locales[
              (routing.locales.indexOf(
                locale as (typeof routing.locales)[number],
              ) +
                1) %
                routing.locales.length
            ];
          router.replace(pathname, { locale: next, scroll: false });
          break;
        }
        case "c":
          copyText(site.links.email.replace("mailto:", "")).then((ok) => {
            if (ok) showToast(t("emailCopied"));
          });
          break;
        case "j":
        case "k":
          if (stepThroughPage(key === "j" ? 1 : -1, sectionIds))
            event.preventDefault();
          break;
      }
    };

    const onToggleEvent = () => toggleHelp();

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener(SHORTCUTS_TOGGLE_EVENT, onToggleEvent);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener(SHORTCUTS_TOGGLE_EVENT, onToggleEvent);
      clearTimeout(toastTimer.current);
    };
  }, [locale, pathname, router, t]);

  const close = () => dialogRef.current?.close();

  const otherRows: [string, string][] = [
    [":", t("commands")],
    ["t", t("theme")],
    ["l", t("language")],
    ["c", t("email")],
    ["?", t("help")],
    ["j", t("next")],
    ["k", t("previous")],
  ];

  return (
    <>
      <div
        role="status"
        className={styles.toast}
        data-visible={toast ? "true" : "false"}
      >
        {toast}
      </div>

      <dialog
        ref={dialogRef}
        className={styles.window}
        aria-labelledby={titleId}
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
      >
        <header className={styles.bar}>
          <h2 id={titleId} className={styles.title}>
            {t("title")}
          </h2>
          <div className={styles.barActions}>
            <span className={styles.hint} aria-hidden="true">
              {t("closeHint")}
            </span>
            <button
              type="button"
              className={styles.close}
              onClick={close}
              aria-label={t("close")}
            >
              [x]
            </button>
          </div>
        </header>
        <div className={styles.body}>
          <dl className={styles.list}>
            {sectionIds.map((id, index) => (
              <div key={id} className={styles.row}>
                <dt>
                  <kbd className={styles.key}>{index + 1}</kbd>
                </dt>
                <dd>{tNav(id)}</dd>
              </div>
            ))}
          </dl>
          <dl className={styles.list}>
            {otherRows.map(([key, label]) => (
              <div key={key} className={styles.row}>
                <dt>
                  <kbd className={styles.key}>{key}</kbd>
                </dt>
                <dd>{label}</dd>
              </div>
            ))}
          </dl>
        </div>
      </dialog>
    </>
  );
}
