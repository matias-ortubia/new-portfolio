"use client";

import {
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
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
  suggestCompletion,
  type Action,
  type Description,
  type Entry,
} from "./commands";
import { loadHistory, pushHistory, saveHistory } from "./history";
import styles from "./CommandPalette.module.css";

// Evento para abrir la línea de comandos desde un botón (en el celular no hay teclado).
export const PALETTE_OPEN_EVENT = "palette:open";

const LOCALE_NAMES: Record<string, string> = {
  es: "español",
  en: "English",
  ja: "日本語",
};

type OutputRow = {
  left: string;
  right: string;
  current?: boolean;
  // Escribir y ejecutar este comando al hacer clic en la fila.
  command?: string;
};
type Output = { groups: { title: string; rows: OutputRow[] }[] };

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
  const barRef = useRef<HTMLElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const outputRef = useRef<HTMLDivElement>(null);
  const statusTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [status, setStatus] = useState("");
  // La lista de sugerencias solo se abre con ↓ (o con el botón en el celular).
  const [listOpen, setListOpen] = useState(false);
  // Resultado de "help" y "colorscheme list": se muestra sobre la línea.
  const [output, setOutput] = useState<Output | null>(null);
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
  // Copia del historial para dibujar el texto gris (las refs no se leen al renderizar).
  const [past, setPast] = useState<string[]>([]);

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

  // Texto gris que se acepta con Tab. Con la lista abierta es la fila elegida.
  const completion = useMemo(() => {
    if (listOpen) {
      return selected && selected.text.startsWith(query.toLowerCase())
        ? selected.text
        : "";
    }
    return suggestCompletion(entries, past, query);
  }, [entries, listOpen, past, query, selected]);
  const ghost = completion.slice(query.length);

  const text = (d: Description) =>
    t(d.key, {
      name: d.name ?? (d.section ? tNav(d.section) : ""),
      mode: d.mode ? tControls(d.mode) : "",
    });

  const show = () => {
    if (barRef.current) return;
    // Solo los proyectos cuya ventana de detalle existe en esta página.
    const openable = projects
      .filter((p) => document.getElementById(`details-${p.slug}`))
      .map(({ slug, name }) => ({ slug, name }));
    returnFocus.current = document.activeElement as HTMLElement | null;
    setBase({ scheme: getScheme(), theme: getTheme(), projects: openable });
    history.current = loadHistory();
    setPast(history.current);
    historyIndex.current = -1;
    setQuery("");
    setActive(0);
    setStatus("");
    setListOpen(false);
    setOutput(null);
    setOpen(true);
  };
  const close = () => {
    setOpen(false);
    applyStored();
    clearTimeout(statusTimer.current);
    // El foco vuelve a donde estaba (si sigue en la página).
    const target = returnFocus.current;
    returnFocus.current = null;
    if (target && document.contains(target)) target.focus();
  };

  // Abrir: ":" (como Vim) o Ctrl/Cmd + K, y el evento de los botones.
  // Cerrar: Esc, también con el foco fuera del campo.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.isComposing) return;
      const isOpen = !!barRef.current;

      if (
        (event.ctrlKey || event.metaKey) &&
        !event.altKey &&
        event.key.toLowerCase() === "k"
      ) {
        // Con otra ventana abierta (compartir, detalle de proyecto) no se pisa.
        if (document.querySelector("dialog[open]")) return;
        event.preventDefault();
        if (isOpen) close();
        else show();
        return;
      }

      if (event.key === "Escape" && isOpen) {
        event.preventDefault();
        close();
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

  // Cualquier elemento con data-commands-trigger abre la línea (en el celular
  // se abre tocando el cursor parpadeante de la portada, sin botón visible).
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      if (target.closest("[data-commands-trigger]")) show();
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
    // show solo usa refs y setters estables
  }, []);

  // El texto gris acompaña al campo cuando lo escrito es más ancho que la
  // línea y el campo se desplaza (si no, las dos capas se pisan).
  const syncGhost = () => {
    const input = inputRef.current;
    if (!input) return;
    if (ghostRef.current)
      ghostRef.current.style.transform = `translateX(${-input.scrollLeft}px)`;
    // Con el texto desplazado, el borde izquierdo se difumina para no dejar
    // a la vista media letra cortada.
    const field = input.parentElement;
    if (field) {
      if (input.scrollLeft > 0) field.dataset.scrolled = "";
      else delete field.dataset.scrolled;
    }
  };
  useLayoutEffect(syncGhost, [open, query, ghost]);

  // El campo se dibuja después de abrir, así que se enfoca acá.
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
    if (!open || !listOpen) return;
    listRef.current
      ?.querySelector('[aria-selected="true"]')
      ?.scrollIntoView({ block: "nearest" });
  }, [open, listOpen, active, results]);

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

  const setText = (value: string) => {
    historyIndex.current = -1;
    setQuery(value);
    setActive(0);
    setStatus("");
    setOutput(null);
  };

  const buildHelp = (): Output => ({
    groups: [
      {
        title: t("helpKeys"),
        rows: [
          { left: "tab", right: t("keyTab") },
          { left: "↓", right: t("keyDown") },
          { left: "↑", right: t("keyUp") },
          { left: "↵", right: t("keyEnter") },
          { left: "esc", right: t("keyEsc") },
        ],
      },
      {
        title: t("helpCommands"),
        // Las mismas filas que resume la lista cuando no hay nada escrito.
        rows: filterEntries(entries, "").map((entry) => ({
          left: entry.label ?? entry.text,
          right: text(entry.description),
        })),
      },
    ],
  });

  const buildSchemes = (): Output => ({
    groups: [
      {
        title: t("schemesTitle"),
        rows: colorschemes.map((scheme) => ({
          left: scheme.id,
          right: scheme.modes.map((mode) => tControls(mode)).join(" · "),
          current: scheme.id === base.scheme,
          command: `colorscheme ${scheme.id}`,
        })),
      },
    ],
  });

  const run = (entry: Entry | undefined) => {
    if (!entry) return;
    if (entry.disabled) {
      flash(text(entry.disabled));
      return;
    }
    const action: Action = entry.action;
    if (action.type === "complete") {
      setText(entry.text);
      return;
    }
    if (action.type !== "quit") {
      history.current = pushHistory(history.current, entry.text);
      saveHistory(history.current);
      setPast(history.current);
    }
    switch (action.type) {
      case "help":
        setText("");
        setListOpen(false);
        setOutput(buildHelp());
        return;
      case "schemes":
        setText("");
        setListOpen(false);
        setOutput(buildSchemes());
        return;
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

  // Tab (o el botón en el celular): acepta el texto gris; si no hay, completa
  // con la primera coincidencia (sirve para abreviaturas como "colo gr").
  const accept = () => {
    if (listOpen && selected) setText(selected.text);
    else if (completion) setText(query + ghost);
    else if (results[0] && query.trim()) setText(results[0].text);
    inputRef.current?.focus();
  };

  const onInputKeyDown = (event: React.KeyboardEvent) => {
    if (event.nativeEvent.isComposing) return;
    const count = results.length;
    // Con la ayuda (o la lista de esquemas) a la vista, las flechas y
    // RePág/AvPág la recorren en vez de abrir las sugerencias o el historial.
    if (output && !listOpen && outputRef.current) {
      const panel = outputRef.current;
      const step: Record<string, number> = {
        ArrowDown: 48,
        ArrowUp: -48,
        PageDown: panel.clientHeight * 0.9,
        PageUp: -panel.clientHeight * 0.9,
      };
      if (event.key in step) {
        event.preventDefault();
        panel.scrollBy({ top: step[event.key] });
        return;
      }
    }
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
        } else if (!listOpen) {
          setOutput(null);
          setListOpen(true);
        } else if (count) setActive((i) => (i + 1) % count);
        break;
      case "ArrowUp":
        event.preventDefault();
        if (
          historyIndex.current >= 0 ||
          (query === "" && !listOpen && history.current.length > 0)
        ) {
          // Como en una terminal: ↑ con el campo vacío recupera el último comando.
          if (historyIndex.current < 0) draft.current = query;
          historyIndex.current = Math.min(
            historyIndex.current + 1,
            history.current.length - 1,
          );
          setQuery(history.current[historyIndex.current]);
          setActive(0);
        } else if (listOpen && count) setActive((i) => (i - 1 + count) % count);
        break;
      case "Enter": {
        event.preventDefault();
        // Con la lista abierta se ejecuta la fila elegida (aunque no se haya
        // escrito nada); si no, la mejor coincidencia.
        if (!query.trim() && !(listOpen && selected)) break;
        const target = listOpen ? selected : results[0];
        if (target) run(target);
        else flash(t("empty"));
        break;
      }
      case "Tab":
        event.preventDefault();
        accept();
        break;
      case "Escape":
        // Primero se repliega lo que se abrió con ↓ o con "help"; después la línea.
        if (listOpen || output) {
          event.preventDefault();
          event.stopPropagation();
          setListOpen(false);
          setOutput(null);
        }
        break;
    }
  };

  const activeId =
    listOpen && selected
      ? `${uid}-opt-${results.indexOf(selected)}`
      : undefined;

  if (!open) return null;

  return (
    <section ref={barRef} className={styles.bar} aria-label={t("title")}>
      {output ? (
        <div ref={outputRef} className={styles.output} aria-live="polite">
          {output.groups.map((group) => (
            <div key={group.title} className={styles.group}>
              <p className={styles.groupTitle}>{group.title}</p>
              <ul>
                {group.rows.map((row) => (
                  <li key={row.left}>
                    {row.command ? (
                      <button
                        type="button"
                        className={`${styles.outputRow} ${styles.clickable}`}
                        onClick={() =>
                          run(entries.find((e) => e.text === row.command))
                        }
                      >
                        <OutputRowContent row={row} current={t("current")} />
                      </button>
                    ) : (
                      <div className={styles.outputRow}>
                        <OutputRowContent row={row} current={t("current")} />
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      ) : null}

      {listOpen ? (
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
                <span className={styles.command}>
                  {entry.label ?? entry.text}
                </span>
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
      ) : null}

      <div className={styles.row}>
        <span className={styles.prompt} aria-hidden="true">
          :
        </span>
        <div className={styles.field}>
          <span className={styles.ghost} aria-hidden="true">
            <span ref={ghostRef} className={styles.ghostText}>
              <span className={styles.typed}>{query}</span>
              {ghost}
            </span>
          </span>
          <input
            ref={inputRef}
            className={styles.input}
            type="text"
            role="combobox"
            aria-label={t("title")}
            aria-expanded={listOpen}
            aria-controls={listOpen ? `${uid}-list` : undefined}
            aria-activedescendant={activeId}
            aria-autocomplete="both"
            // El placeholder se oculta si hay texto gris (la fila elegida de la lista)
            // o si se está mostrando la ayuda.
            placeholder={ghost || output ? "" : t("placeholder")}
            value={query}
            autoComplete="off"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="go"
            onChange={(event) => setText(event.target.value)}
            onKeyDown={onInputKeyDown}
            onScroll={syncGhost}
            onKeyUp={syncGhost}
            onSelect={syncGhost}
          />
        </div>
        <span className={styles.hint} aria-hidden="true">
          {listOpen ? t("hintList") : output ? t("hintOutput") : t("hint")}
        </span>
        <span role="status" className={styles.status}>
          {status}
        </span>
        {/* En el celular no hay Tab ni flechas: botones equivalentes. */}
        <span className={styles.touch}>
          <button
            type="button"
            className={styles.button}
            onClick={accept}
            aria-label={t("accept")}
          >
            [tab]
          </button>
          <button
            type="button"
            className={styles.button}
            onClick={() => {
              setOutput(null);
              setListOpen((value) => !value);
              inputRef.current?.focus();
            }}
            aria-label={t("toggleList")}
            aria-pressed={listOpen}
          >
            [↓]
          </button>
          <button
            type="button"
            className={styles.button}
            onClick={close}
            aria-label={t("close")}
          >
            [x]
          </button>
        </span>
      </div>
    </section>
  );
}

function OutputRowContent({
  row,
  current,
}: {
  row: OutputRow;
  current: string;
}) {
  return (
    <>
      <span className={styles.command}>{row.left}</span>
      <span className={styles.description}>{row.right}</span>
      {row.current ? <span className={styles.badge}>● {current}</span> : null}
    </>
  );
}
