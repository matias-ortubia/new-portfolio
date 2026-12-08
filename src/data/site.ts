export const site = {
  name: "Matías Ortubia",
  brand: "matias.dev",
  cvPath: "/MATIAS-ORTUBIA-CV_ES.pdf",
  links: {
    github: "https://github.com/matias-ortubia/",
    linkedin: "https://www.linkedin.com/in/matiasortubia/",
    email: "matiortubia@gmail.com",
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
