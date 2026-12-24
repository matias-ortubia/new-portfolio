import {
  colorschemes,
  defaultScheme,
  findScheme,
  hasLightMode,
  type Mode,
} from "@/data/colorschemes";

export type Theme = Mode;

// Qué hay guardado y qué se ve:
// - localStorage guarda lo que la persona ELIGIÓ: "scheme" (esquema) y "theme"
//   (oscuro o claro).
// - <html data-scheme data-theme> guarda lo que se VE. Puede diferir: si el
//   esquema elegido es solo oscuro (Monokai) y después se pasa a modo claro, se
//   ve el claro del esquema por defecto (Catppuccin Latte). Al volver al
//   oscuro se recupera lo elegido. (Elegir un esquema solo oscuro estando en
//   claro, en cambio, pasa a oscuro: ver modeFor.)
// Un <script> inline lo aplica antes del primer pintado (sin parpadeo).

// Respaldo en memoria para cuando el storage está bloqueado (modo privado): el
// cambio igual vale mientras dure la visita, incluso si el layout se remonta.
const memory: Record<string, string | undefined> = {};

function read(key: string): string | null {
  if (memory[key] !== undefined) return memory[key]!;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
    delete memory[key];
  } catch {
    memory[key] = value;
  }
}

export function getTheme(): Theme {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

export function getScheme(): string {
  return document.documentElement.dataset.scheme ?? defaultScheme;
}

export function getStoredScheme(): string {
  const stored = read("scheme");
  return findScheme(stored) ? stored! : defaultScheme;
}

export function getStoredTheme(): Theme {
  return read("theme") === "light" ? "light" : "dark";
}

// Esquema que realmente se pinta: uno solo oscuro, en modo claro, cae al claro
// del esquema por defecto.
export function effectiveScheme(scheme: string, theme: Theme): string {
  return theme === "light" && !hasLightMode(scheme) ? defaultScheme : scheme;
}

// Pone los atributos de <html> sin guardar nada (sirve para previsualizar).
export function showTheme(scheme: string, theme: Theme) {
  const root = document.documentElement;
  const effective = effectiveScheme(scheme, theme);
  if (effective === defaultScheme) delete root.dataset.scheme;
  else root.dataset.scheme = effective;
  root.dataset.theme = theme;
}

// Aplica lo guardado. También se usa para deshacer una previsualización.
export function applyStored() {
  showTheme(getStoredScheme(), getStoredTheme());
}

// Modo que corresponde al elegir un esquema: uno solo oscuro (Monokai) no tiene
// claro, así que elegirlo estando en claro pasa a oscuro.
export function modeFor(scheme: string, theme: Theme): Theme {
  return theme === "light" && !hasLightMode(scheme) ? "dark" : theme;
}

// Cambia el esquema (y opcionalmente el modo) y lo guarda.
export function setScheme(scheme: string, theme?: Theme): boolean {
  if (!findScheme(scheme)) return false;
  const stored = getStoredTheme();
  const mode = modeFor(scheme, theme ?? stored);
  write("scheme", scheme);
  if (theme || mode !== stored) write("theme", mode);
  applyStored();
  return true;
}

export function setTheme(theme: Theme) {
  write("theme", theme);
  applyStored();
}

export function toggleTheme(): Theme {
  const next: Theme = getTheme() === "dark" ? "light" : "dark";
  setTheme(next);
  return next;
}

// Mismo trabajo que applyStored(), pero como texto para un <script> que corre
// antes de que React cargue. tests/unit/theme.test.ts comprueba que ambos den
// el mismo resultado.
export const themeInitScript = `try{var d=document.documentElement,s=localStorage.getItem("scheme"),t=localStorage.getItem("theme")==="light"?"light":"dark",m=${JSON.stringify(
  Object.fromEntries(
    colorschemes.map((c) => [c.id, c.modes.includes("light")]),
  ),
)};if(!(s in m))s="${defaultScheme}";if(t==="light"&&!m[s])s="${defaultScheme}";if(s!=="${defaultScheme}")d.dataset.scheme=s;else delete d.dataset.scheme;d.dataset.theme=t}catch(e){}`;
