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
//   esquema elegido es solo oscuro (Monokai), se ve oscuro aunque la persona
//   haya elegido claro. Al volver a un esquema con modo claro, se recupera.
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

// Pone los atributos de <html> sin guardar nada (sirve para previsualizar).
export function showTheme(scheme: string, theme: Theme) {
  const root = document.documentElement;
  const effective: Theme = hasLightMode(scheme) ? theme : "dark";
  if (scheme === defaultScheme) delete root.dataset.scheme;
  else root.dataset.scheme = scheme;
  root.dataset.theme = effective;
}

// Aplica lo guardado. También se usa para deshacer una previsualización.
export function applyStored() {
  showTheme(getStoredScheme(), getStoredTheme());
}

// Cambia el esquema (y opcionalmente el modo) y lo guarda.
export function setScheme(scheme: string, theme?: Theme): boolean {
  if (!findScheme(scheme)) return false;
  if (theme === "light" && !hasLightMode(scheme)) return false;
  write("scheme", scheme);
  if (theme) write("theme", theme);
  applyStored();
  return true;
}

// Devuelve false si el esquema actual no tiene ese modo.
export function setTheme(theme: Theme): boolean {
  if (theme === "light" && !hasLightMode(getScheme())) return false;
  write("theme", theme);
  applyStored();
  return true;
}

export function toggleTheme(): Theme {
  // Esquema solo oscuro: no hay nada que alternar.
  if (!hasLightMode(getScheme())) return "dark";
  const next: Theme = getTheme() === "dark" ? "light" : "dark";
  setTheme(next);
  return next;
}

// Mismo trabajo que applyStored(), pero como texto para un <script> que corre
// antes de que React cargue. tests/unit/theme.test.ts comprueba que ambos den
// el mismo resultado.
export const themeInitScript = `try{var d=document.documentElement,s=localStorage.getItem("scheme"),t=localStorage.getItem("theme"),m=${JSON.stringify(
  Object.fromEntries(
    colorschemes.map((c) => [c.id, c.modes.includes("light")]),
  ),
)};if(!(s in m))s="${defaultScheme}";if(s!=="${defaultScheme}")d.dataset.scheme=s;else delete d.dataset.scheme;d.dataset.theme=t==="light"&&m[s]?"light":"dark"}catch(e){}`;
