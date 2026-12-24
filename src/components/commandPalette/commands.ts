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
  | { type: "help" }
  | { type: "schemes" }
  // Completa el texto (para las filas que resumen un grupo: "goto <section>").
  | { type: "complete" }
  | { type: "quit" };

// Descripción traducible: la clave de messages.commands y sus datos.
export type Description = {
  key: string;
  name?: string; // texto literal (nombre de un esquema o de un idioma)
  section?: string; // id de sección, se traduce con messages.nav
  mode?: Mode; // se traduce con messages.controls
};

export type Entry = {
  // Lo que se escribe (y lo que se completa con Tab).
  text: string;
  // Cómo se muestra, si no es el texto tal cual ("goto <section>").
  label?: string;
  // "group": fila que resume un conjunto ("colorscheme <name>").
  // "detail": cada opción del conjunto; solo aparecen cuando ya se escribió
  // el comando y se está eligiendo el argumento (ver visibleIn).
  kind?: "group" | "detail";
  // Cuántos caracteres del argumento hacen falta para listar las opciones
  // (con los esquemas de color no se listan todos hasta escribir algo).
  minArg?: number;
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

  entries.push({
    text: "help",
    alts: ["h", "?"],
    description: { key: "help" },
    action: { type: "help" },
  });

  const group = (
    word: string,
    arg: string,
    key: string,
    minArg = 0,
  ): Entry => ({
    text: `${word} `,
    label: `${word} <${arg}>`,
    alts: [],
    kind: "group",
    minArg,
    description: { key },
    action: { type: "complete" },
  });
  const detail = (entry: Entry, minArg = 0): Entry => ({
    ...entry,
    kind: "detail",
    minArg,
  });

  entries.push(group("goto", "section", "groupGoto"));
  for (const id of input.sections) {
    entries.push(
      detail({
        text: `goto ${id}`,
        alts: [],
        description: { key: "goto", section: id },
        action: { type: "goto", id },
      }),
    );
  }

  if (input.projects.length > 0) {
    entries.push(group("project", "name", "groupProject"));
  }
  for (const { slug, name } of input.projects) {
    const byName = `project ${name.toLowerCase()}`;
    entries.push(
      detail({
        text: `project ${slug}`,
        alts: byName === `project ${slug}` ? [] : [byName],
        description: { key: "project", name },
        action: { type: "project", slug },
      }),
    );
  }

  entries.push(group("lang", "code", "groupLang"));
  for (const locale of input.locales) {
    entries.push(
      detail({
        text: `lang ${locale}`,
        alts: [`language ${locale}`],
        description: { key: "lang", name: input.localeNames[locale] ?? locale },
        action: { type: "lang", locale },
      }),
    );
  }

  const noLight: Description = {
    key: "noLight",
    name: schemes.find((s) => s.id === currentScheme)?.name ?? currentScheme,
  };
  entries.push(group("theme", "mode", "groupTheme"));
  for (const mode of ["dark", "light"] as const) {
    entries.push(
      detail({
        text: `theme ${mode}`,
        alts: [],
        description: { key: "theme", mode },
        action: { type: "theme", mode },
        current: currentTheme === mode,
        disabled: mode === "light" && !input.hasLight ? noLight : undefined,
      }),
    );
  }
  entries.push(
    detail({
      text: "theme toggle",
      alts: [],
      description: { key: "themeToggle" },
      action: { type: "theme", mode: "toggle" },
      disabled: input.hasLight ? undefined : noLight,
    }),
  );

  // Los esquemas no se listan todos: "colorscheme list" los muestra y cada uno
  // aparece cuando se empieza a escribir su nombre.
  entries.push(group("colorscheme", "name", "groupScheme", 1));
  entries.push({
    text: "colorscheme list",
    alts: ["colorschemes"],
    description: { key: "schemesList" },
    action: { type: "schemes" },
  });
  for (const scheme of schemes) {
    const alts = (scheme.aliases ?? []).map((alias) => `colorscheme ${alias}`);
    entries.push(
      detail(
        {
          text: `colorscheme ${scheme.id}`,
          alts,
          description: { key: "scheme", name: scheme.name },
          action: { type: "scheme", id: scheme.id },
          current: scheme.id === currentScheme,
        },
        1,
      ),
    );
    // Los esquemas con dos modos también se pueden pedir con el modo.
    if (scheme.modes.length > 1) {
      for (const mode of scheme.modes) {
        entries.push(
          detail(
            {
              text: `colorscheme ${scheme.id} ${mode}`,
              alts: (scheme.aliases ?? []).map(
                (alias) => `colorscheme ${alias} ${mode}`,
              ),
              description: { key: "schemeMode", name: scheme.name, mode },
              action: { type: "scheme", id: scheme.id, mode },
              current: scheme.id === currentScheme && mode === currentTheme,
            },
            1,
          ),
        );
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

// Qué filas se listan: las que resumen un grupo ("goto <section>") mientras
// se escribe el comando, y las opciones concretas cuando ya se pasó al
// argumento. Si lo escrito no empieza como ningún comando ("about",
// "monokai"), se buscan directamente entre las opciones.
function visibleIn(entry: Entry, raw: string): boolean {
  if (!entry.kind) return true;
  const typed = raw.replace(/^[\s:]+/, "").toLowerCase();
  const space = typed.search(/\s/);
  const argLength = space < 0 ? 0 : typed.slice(space).trim().length;
  const minArg = entry.minArg ?? 0;
  if (entry.kind === "group") return space < 0 || argLength < minArg;
  if (space >= 0) return argLength >= minArg;
  // Sin espacio: la opción se oculta si lo escrito es el principio de su
  // comando (la fila del grupo ya la representa).
  const word = entry.text.split(" ")[0];
  return !word.startsWith(typed);
}

export function filterEntries(entries: Entry[], rawQuery: string): Entry[] {
  const query = normalizeQuery(rawQuery);
  const listed = entries.filter((entry) => visibleIn(entry, rawQuery));
  if (!query) return listed;
  return listed
    .map((entry, index) => {
      const ranks = [entry.text.trimEnd(), ...entry.alts]
        .map((text) => rank(text, query))
        .filter((r) => r >= 0);
      const best = ranks.length ? Math.min(...ranks) : -1;
      // Lo escrito tal cual (por ejemplo, un comando recuperado del historial) va primero.
      const exact = [entry.text.trimEnd(), ...entry.alts].includes(query)
        ? 0
        : 1;
      return { entry, index, rank: best, exact };
    })
    .filter((item) => item.rank >= 0)
    .sort((a, b) => a.rank - b.rank || a.exact - b.exact || a.index - b.index)
    .map((item) => item.entry);
}

// Texto gris que se acepta con Tab: considera TODAS las opciones (también las
// que no se listan, como cada esquema de color). Primero lo que ya se
// escribió antes (historial); si no, lo que tienen en común las opciones que
// empiezan igual, o la primera si no hay nada en común.
export function suggestCompletion(
  entries: Entry[],
  history: readonly string[],
  typed: string,
): string {
  const q = typed.toLowerCase();
  if (!q || /^\s/.test(q)) return "";
  const texts = [
    ...entries.map((entry) => entry.text),
    ...entries.flatMap((entry) => entry.alts),
  ];
  const past = history.find((h) => h.length > q.length && h.startsWith(q));
  if (past && texts.includes(past)) return past;
  const matches = texts.filter((text) => text.startsWith(q));
  if (matches.length === 0) return "";
  let common = matches[0];
  for (const match of matches) {
    while (!match.startsWith(common)) common = common.slice(0, -1);
  }
  if (common.length > q.length) return common;
  return matches.find((match) => match.length > q.length) ?? "";
}
