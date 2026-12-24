"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { routing } from "@/i18n/routing";
import { usePathname, useRouter } from "@/i18n/navigation";
import { sectionIds, site } from "@/data/site";
import { projects } from "@/data/projects";
import { colorschemes, hasLightMode, type Mode } from "@/data/colorschemes";
import { copyText } from "@/lib/copyText";
import {
  applyStored,
  getScheme,
  getStoredScheme,
  getStoredTheme,
  getTheme,
  setScheme,
  setTheme,
  showTheme,
  toggleTheme,
} from "@/lib/theme";
import {
  buildEntries,
  filterEntries,
  type Action,
  type Description,
  type Entry,
} from "./commands";
import { loadHistory, pushHistory, saveHistory } from "./history";
import styles from "./CommandPalette.module.css";

// Evento para abrir la paleta desde un botón (en el celular no hay teclado).
export const PALETTE_OPEN_EVENT = "palette:open";

const LOCALE_NAMES: Record<string, string> = {
  es: "español",
  en: "English",
  ja: "日本語",
};

function isTyping(target: EventTarget | null) {
  const el = target as HTMLElement | null;
  return (
    !!el &&
    (el.isContentEditable ||
      ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName))
  );
}

export default function CommandPalette() {
  const t = useTranslations("commands");
  const tNav = useTranslations("nav");
  const tControls = useTranslations("controls");
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const uid = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const statusTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [status, setStatus] = useState("");
  // Esquema y modo que había al abrir (la paleta puede previsualizar otros).
  const [base, setBase] = useState<{
    scheme: string;
    theme: Mode;
    projects: { slug: string; name: string }[];
  }>({ scheme: "catppuccin", theme: "dark", projects: [] });
  // Historial (↑ en el campo vacío): el más reciente primero.
  const history = useRef<string[]>([]);
  const historyIndex = useRef(-1);
  const draft = useRef("");

  const entries = useMemo(
    () =>
      buildEntries({
        sections: sectionIds,
        projects: base.projects,
        locales: routing.locales,
        localeNames: LOCALE_NAMES,
        schemes: colorschemes,
        currentScheme: base.scheme,
        currentTheme: base.theme,
        hasLight: hasLightMode(base.scheme),
        links: { github: site.links.github, linkedin: site.links.linkedin },
      }),
    [base],
  );
  const results = useMemo(
    () => filterEntries(entries, query),
    [entries, query],
  );
  const selected: Entry | undefined =
    results[Math.min(active, results.length - 1)];

  const text = (d: Description) =>
    t(d.key, {
      name: d.name ?? (d.section ? tNav(d.section) : ""),
      mode: d.mode ? tControls(d.mode) : "",
    });

  const show = () => {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    // Solo los proyectos cuya ventana de detalle existe en esta página.
    const openable = projects
      .filter((p) => document.getElementById(`details-${p.slug}`))
      .map(({ slug, name }) => ({ slug, name }));
    setBase({ scheme: getScheme(), theme: getTheme(), projects: openable });
    history.current = loadHistory();
    historyIndex.current = -1;
    setQuery("");
    setActive(0);
    setStatus("");
    dialog.showModal();
    setOpen(true);
  };
  const close = () => dialogRef.current?.close();

  // Abrir: ":" (como Vim) o Ctrl/Cmd + K, y el evento de los botones.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.isComposing) return;
      const dialog = dialogRef.current;

      if (
        (event.ctrlKey || event.metaKey) &&
        !event.altKey &&
        event.key.toLowerCase() === "k"
      ) {
        // Con otra ventana abierta (compartir, detalle de proyecto) no se pisa.
        if (document.querySelector("dialog[open]") && !dialog?.open) return;
        event.preventDefault();
        if (dialog?.open) close();
        else show();
        return;
      }

      if (
        event.key === ":" &&
        !event.ctrlKey &&
        !event.metaKey &&
        !event.altKey
      ) {
        if (isTyping(event.target) || document.querySelector("dialog[open]"))
          return;
        event.preventDefault();
        show();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener(PALETTE_OPEN_EVENT, show);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener(PALETTE_OPEN_EVENT, show);
      clearTimeout(statusTimer.current);
    };
    // show/close solo usan refs y setters estables
  }, []);

  // El campo se dibuja después de showModal(), así que se enfoca acá.
  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  // Previsualiza el esquema de la fila resaltada; al cerrar se deshace.
  useEffect(() => {
    if (!open) return;
    const action = selected?.action;
    if (action?.type === "scheme") {
      showTheme(action.id, action.mode ?? getStoredTheme());
    } else if (
      action?.type === "theme" &&
      action.mode !== "toggle" &&
      !selected?.disabled
    ) {
      showTheme(getStoredScheme(), action.mode);
    } else {
      applyStored();
    }
  }, [open, selected]);

  // Mantiene visible la fila resaltada.
  useEffect(() => {
    if (!open) return;
    listRef.current
      ?.querySelector('[aria-selected="true"]')
      ?.scrollIntoView({ block: "nearest" });
  }, [open, active, results]);

  const flash = (message: string, closeAfter?: number) => {
    setStatus(message);
    clearTimeout(statusTimer.current);
    if (closeAfter) statusTimer.current = setTimeout(close, closeAfter);
  };

  const goto = (id: string) => {
    const link = document.querySelector<HTMLAnchorElement>(
      `nav a[href="#${id}"]`,
    );
    if (link) link.click();
    else if (document.getElementById(id))
      document.getElementById(id)?.scrollIntoView();
    else router.push(`/#${id}`);
  };

  const run = (entry: Entry | undefined) => {
    if (!entry) return;
    if (entry.disabled) {
      flash(text(entry.disabled));
      return;
    }
    const action: Action = entry.action;
    if (action.type !== "quit") {
      history.current = pushHistory(history.current, entry.text);
      saveHistory(history.current);
    }
    switch (action.type) {
      case "project":
        close();
        (
          document.getElementById(
            `details-${action.slug}`,
          ) as HTMLDialogElement | null
        )?.showModal();
        return;
      case "scheme":
        setScheme(action.id, action.mode);
        break;
      case "theme":
        if (action.mode === "toggle") toggleTheme();
        else setTheme(action.mode);
        break;
      case "lang":
        close();
        if (action.locale !== locale)
          router.replace(pathname, { locale: action.locale, scroll: false });
        return;
      case "goto":
        close();
        goto(action.id);
        return;
      case "cv":
        window.open(
          site.cvPaths[locale as keyof typeof site.cvPaths],
          "_blank",
          "noopener",
        );
        break;
      case "link":
        window.open(action.url, "_blank", "noopener,noreferrer");
        break;
      case "top":
        close();
        window.scrollTo({ top: 0 });
        return;
      case "email":
        copyText(site.links.email.replace("mailto:", "")).then((ok) => {
          if (ok) flash(t("emailCopied"), 700);
        });
        return;
      case "quit":
        break;
    }
    close();
  };

  const onInputKeyDown = (event: React.KeyboardEvent) => {
    if (event.nativeEvent.isComposing) return;
    const count = results.length;
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        if (historyIndex.current >= 0) {
          // Hacia comandos más nuevos; al llegar al final vuelve lo que se estaba escribiendo.
          historyIndex.current -= 1;
          setQuery(
            historyIndex.current >= 0
              ? history.current[historyIndex.current]
              : draft.current,
          );
          setActive(0);
        } else if (count) setActive((i) => (i + 1) % count);
        break;
      case "ArrowUp":
        event.preventDefault();
        if (
          historyIndex.current >= 0 ||
          (query === "" && active === 0 && history.current.length > 0)
        ) {
          // Como en una terminal: ↑ con el campo vacío recupera el último comando.
          if (historyIndex.current < 0) draft.current = query;
          historyIndex.current = Math.min(
            historyIndex.current + 1,
            history.current.length - 1,
          );
          setQuery(history.current[historyIndex.current]);
          setActive(0);
        } else if (count) setActive((i) => (i - 1 + count) % count);
        break;
      case "Enter":
        event.preventDefault();
        run(selected);
        break;
      case "Tab":
        event.preventDefault();
        if (selected) {
          setQuery(selected.text);
          setActive(0);
        }
        break;
    }
  };

  const activeId = selected
    ? `${uid}-opt-${results.indexOf(selected)}`
    : undefined;

  return (
    <dialog
      ref={dialogRef}
      className={styles.window}
      aria-label={t("title")}
      onClose={() => {
        // El evento "close" llega de forma asíncrona: si la paleta ya se volvió
        // a abrir, ese cierre viejo no tiene que pisar la sesión nueva.
        if (dialogRef.current?.open) return;
        setOpen(false);
        applyStored();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      {open ? (
        <>
          <div className={styles.promptRow}>
            <span className={styles.prompt} aria-hidden="true">
              :
            </span>
            <input
              ref={inputRef}
              className={styles.input}
              type="text"
              role="combobox"
              aria-label={t("title")}
              aria-expanded="true"
              aria-controls={`${uid}-list`}
              aria-activedescendant={activeId}
              aria-autocomplete="list"
              placeholder={t("placeholder")}
              value={query}
              autoComplete="off"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="go"
              onChange={(event) => {
                historyIndex.current = -1;
                setQuery(event.target.value);
                setActive(0);
                setStatus("");
              }}
              onKeyDown={onInputKeyDown}
            />
            <button
              type="button"
              className={styles.close}
              onClick={close}
              aria-label={t("close")}
            >
              [x]
            </button>
          </div>

          <ul
            ref={listRef}
            id={`${uid}-list`}
            role="listbox"
            aria-label={t("listLabel")}
            className={styles.list}
          >
            {results.length === 0 ? (
              <li className={styles.empty}>{t("empty")}</li>
            ) : (
              results.map((entry, index) => (
                <li
                  key={entry.text}
                  id={`${uid}-opt-${index}`}
                  role="option"
                  aria-selected={entry === selected}
                  aria-disabled={entry.disabled ? true : undefined}
                  className={styles.option}
                  onMouseMove={() => active !== index && setActive(index)}
                  onClick={() => run(entry)}
                >
                  <span className={styles.command}>{entry.text}</span>
                  <span className={styles.description}>
                    {text(entry.disabled ?? entry.description)}
                  </span>
                  {entry.current ? (
                    <span className={styles.badge}>● {t("current")}</span>
                  ) : null}
                </li>
              ))
            )}
          </ul>

          <p className={styles.footer}>
            <span className={styles.hint} aria-hidden="true">
              {t("hint")}
            </span>
            <span role="status" className={styles.status}>
              {status}
            </span>
          </p>
        </>
      ) : null}
    </dialog>
  );
}
