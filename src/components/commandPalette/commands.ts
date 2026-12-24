import type { Colorscheme, Mode } from "@/data/colorschemes";

// Lógica pura de la paleta (sin React): qué comandos existen y cómo se filtran.

export type Action =
  | { type: "goto"; id: string }
  | { type: "project"; slug: string }
  | { type: "lang"; locale: string }
  | { type: "theme"; mode: Mode | "toggle" }
  | { type: "scheme"; id: string; mode?: Mode }
  | { type: "cv" }
  | { type: "email" }
  | { type: "link"; url: string }
  | { type: "top" }
  | { type: "quit" };

// Descripción traducible: la clave de messages.palette y sus datos.
export type Description = {
  key: string;
  name?: string; // texto literal (nombre de un esquema o de un idioma)
  section?: string; // id de sección, se traduce con messages.nav
  mode?: Mode; // se traduce con messages.controls
};

export type Entry = {
  // Lo que se escribe (y lo que se completa con Tab).
  text: string;
  // Otras formas de escribirlo (por ejemplo "groovebox" por "gruvbox").
  alts: string[];
  description: Description;
  action: Action;
  current?: boolean;
  // Motivo por el que no se puede ejecutar ahora (se muestra en la fila).
  disabled?: Description;
};

type BuildInput = {
  sections: readonly string[];
  // Proyectos cuyo detalle se puede abrir en la página actual.
  projects: readonly { slug: string; name: string }[];
  locales: readonly string[];
  localeNames: Record<string, string>;
  schemes: readonly Colorscheme[];
  currentScheme: string;
  currentTheme: Mode; // lo que se ve
  hasLight: boolean; // el esquema actual tiene modo claro
  links: { github: string; linkedin: string };
};

export function buildEntries(input: BuildInput): Entry[] {
  const { schemes, currentScheme, currentTheme } = input;
  const entries: Entry[] = [];

  for (const id of input.sections) {
    entries.push({
      text: `goto ${id}`,
      alts: [],
      description: { key: "goto", section: id },
      action: { type: "goto", id },
    });
  }

  for (const { slug, name } of input.projects) {
    const byName = `project ${name.toLowerCase()}`;
    entries.push({
      text: `project ${slug}`,
      alts: byName === `project ${slug}` ? [] : [byName],
      description: { key: "project", name },
      action: { type: "project", slug },
    });
  }

  for (const locale of input.locales) {
    entries.push({
      text: `lang ${locale}`,
      alts: [`language ${locale}`],
      description: { key: "lang", name: input.localeNames[locale] ?? locale },
      action: { type: "lang", locale },
    });
  }

  const noLight: Description = {
    key: "noLight",
    name: schemes.find((s) => s.id === currentScheme)?.name ?? currentScheme,
  };
  for (const mode of ["dark", "light"] as const) {
    entries.push({
      text: `theme ${mode}`,
      alts: [],
      description: { key: "theme", mode },
      action: { type: "theme", mode },
      current: currentTheme === mode,
      disabled: mode === "light" && !input.hasLight ? noLight : undefined,
    });
  }
  entries.push({
    text: "theme toggle",
    alts: [],
    description: { key: "themeToggle" },
    action: { type: "theme", mode: "toggle" },
    disabled: input.hasLight ? undefined : noLight,
  });

  for (const scheme of schemes) {
    const alts = (scheme.aliases ?? []).map((alias) => `colorscheme ${alias}`);
    entries.push({
      text: `colorscheme ${scheme.id}`,
      alts,
      description: { key: "scheme", name: scheme.name },
      action: { type: "scheme", id: scheme.id },
      current: scheme.id === currentScheme,
    });
    // Los esquemas con dos modos también se pueden pedir con el modo.
    if (scheme.modes.length > 1) {
      for (const mode of scheme.modes) {
        entries.push({
          text: `colorscheme ${scheme.id} ${mode}`,
          alts: (scheme.aliases ?? []).map(
            (alias) => `colorscheme ${alias} ${mode}`,
          ),
          description: { key: "schemeMode", name: scheme.name, mode },
          action: { type: "scheme", id: scheme.id, mode },
          current: scheme.id === currentScheme && mode === currentTheme,
        });
      }
    }
  }

  entries.push(
    {
      text: "cv",
      alts: [],
      description: { key: "cv" },
      action: { type: "cv" },
    },
    {
      text: "email",
      alts: [],
      description: { key: "email" },
      action: { type: "email" },
    },
    {
      text: "github",
      alts: [],
      description: { key: "github" },
      action: { type: "link", url: input.links.github },
    },
    {
      text: "linkedin",
      alts: [],
      description: { key: "linkedin" },
      action: { type: "link", url: input.links.linkedin },
    },
    {
      text: "top",
      alts: [],
      description: { key: "top" },
      action: { type: "top" },
    },
    {
      text: "quit",
      alts: ["q"],
      description: { key: "quit" },
      action: { type: "quit" },
    },
  );

  return entries;
}

// Abreviaturas de la primera palabra, como en Vim (:colo gruvbox, :go about).
// Solo valen cuando ya hay algo después: escribiendo "colo" todavía se está
// completando la palabra "colorscheme".
const COMMAND_ALIASES: Record<string, string> = {
  colo: "colorscheme",
  color: "colorscheme",
  go: "goto",
};

export function normalizeQuery(raw: string): string {
  const cleaned = raw.trim().replace(/^:+/, "").trim().toLowerCase();
  if (!cleaned) return "";
  const [first, ...rest] = cleaned.split(/\s+/);
  const command = rest.length > 0 ? (COMMAND_ALIASES[first] ?? first) : first;
  return [command, ...rest].join(" ");
}

// 0: empieza igual · 1: cada palabra es prefijo de una palabra, en orden ·
// 2: lo contiene · -1: no coincide.
function rank(text: string, query: string): number {
  if (text.startsWith(query)) return 0;
  const words = text.split(" ");
  let from = 0;
  const ordered = query.split(" ").every((token) => {
    const at = words.findIndex((w, i) => i >= from && w.startsWith(token));
    if (at < 0) return false;
    from = at + 1;
    return true;
  });
  if (ordered) return 1;
  return text.includes(query) ? 2 : -1;
}

export function filterEntries(entries: Entry[], rawQuery: string): Entry[] {
  const query = normalizeQuery(rawQuery);
  if (!query) return entries;
  return entries
    .map((entry, index) => {
      const ranks = [entry.text, ...entry.alts]
        .map((text) => rank(text, query))
        .filter((r) => r >= 0);
      const best = ranks.length ? Math.min(...ranks) : -1;
      // Lo escrito tal cual (por ejemplo, un comando recuperado del historial) va primero.
      const exact = [entry.text, ...entry.alts].includes(query) ? 0 : 1;
      return { entry, index, rank: best, exact };
    })
    .filter((item) => item.rank >= 0)
    .sort((a, b) => a.rank - b.rank || a.exact - b.exact || a.index - b.index)
    .map((item) => item.entry);
}
