// Historial de comandos de la paleta (como el de una terminal): se recorre con
// la flecha ↑ en el campo vacío.

const KEY = "palette-history";
export const MAX_HISTORY = 20;

// Si el storage está bloqueado, el historial vale al menos durante la visita.
let fallback: string[] | null = null;

// El más reciente primero, sin repetidos.
export function pushHistory(
  list: readonly string[],
  command: string,
  max = MAX_HISTORY,
): string[] {
  return [command, ...list.filter((item) => item !== command)].slice(0, max);
}

export function loadHistory(): string[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is string => typeof item === "string")
      .slice(0, MAX_HISTORY);
  } catch {
    return fallback ?? [];
  }
}

export function saveHistory(list: readonly string[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
    fallback = null;
  } catch {
    fallback = [...list];
  }
}
