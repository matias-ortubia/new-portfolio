// TODO: reemplazar por tus datos reales.
export const site = {
  name: "Matías Ortubia",
  brand: "matias.dev",
  cvPath: "/cv-matias-ortubia.pdf", // poné el PDF en /public con este nombre
  links: {
    github: "https://github.com/",
    linkedin: "https://www.linkedin.com/",
    email: "mailto:tu@email.com",
  },
} as const;

// Orden de las secciones: define el nav, el scroll-spy y los ids de la página.
export const sectionIds = [
  "home",
  "about",
  "skills",
  "experience",
  "projects",
  "contact",
] as const;

export type SectionId = (typeof sectionIds)[number];
