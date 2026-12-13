export type Theme = "dark" | "light";

// El tema vive en document.documentElement.dataset.theme (lo setea un script
// inline antes de pintar, para que no haya parpadeo).
export function getTheme(): Theme {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

export function toggleTheme(): Theme {
  const next: Theme = getTheme() === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  try {
    window.localStorage.setItem("theme", next);
  } catch {
    // modo privado o storage bloqueado: el tema igual cambia en esta visita
  }
  return next;
}
