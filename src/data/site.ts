export const site = {
  name: "Matías Ortubia",
  brand: "matias.dev",
  cvPaths: {
    es: "/CV-Matias-Ortubia-es.pdf",
    en: "/CV-Matias-Ortubia-en.pdf",
    ja: "/CV-Matias-Ortubia-ja.pdf",
  },
  links: {
    github: "https://github.com/matias-ortubia/",
    linkedin: "https://www.linkedin.com/in/matiasortubia/",
    email: "mailto:matiortubia@gmail.com",
  },
} as const;

export const sectionIds = [
  "home",
  "about",
  "skills",
  "experience",
  "projects",
  "contact",
] as const;

export type SectionId = (typeof sectionIds)[number];
