export type ExperienceEntry = {
  // Clave de los textos en messages: experience.entries.<id>
  id: string;
  company: string;
  start: string;
  end: string | null; // null: presente
};

// Orden: del más reciente al más antiguo.
export const experience: ExperienceEntry[] = [
  { id: "despegar", company: "Despegar", start: "2023-08", end: "2026-04" },
  { id: "huenei", company: "Huenei", start: "2026-9", end: null }
];
