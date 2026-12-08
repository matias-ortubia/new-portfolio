export type ExperienceEntry = {
  // Clave de los textos en messages: experience.entries.<id>
  id: string;
  company: string;
  // Mes y año ("YYYY-MM"). Se formatean según el idioma de la página.
  start: string;
  // null = trabajo actual (se muestra "presente").
  end: string | null;
};

// Orden: del más reciente al más antiguo.
export const experience: ExperienceEntry[] = [
  { id: "despegar", company: "Despegar", start: "2023-09", end: "2026-04" },
  { id: "huenei", company: "Huenei", start: "2026-10", end: null }
];
