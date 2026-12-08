export type Project = {
  slug: string;
  name: string;
  stack: string[];
  repo?: string;
  demo?: string;
  image?: string;
  // "wide" (16:9, por defecto) para apps de escritorio; "tall" (9:16) para
  // apps pensadas para mobile.
  shape?: "wide" | "tall";
};

// El primero se muestra destacado. TODO: completar repos, demos y capturas.
export const projects: Project[] = [
  {
    slug: "kanji-srs",
    name: "kanji-srs",
    stack: ["Angular", "TypeScript", "SCSS"],
    shape: "tall",
    repo: "https://github.com/matias-ortubia/kanji-practice",
    demo: "https://nichia-kanji.netlify.app/#/kanji",
    image: "/projects/japanese-practice.png",
  },
  {
    slug: "wordle-app",
    name: "wordle-app",
    stack: ["React", "Node.js", "Express.js", "PostgreSQL", "AWS"],
    shape: "tall",
    repo: "https://github.com/matias-ortubia/react-wordle",
    demo: "https://d18o80j1d5xjb3.cloudfront.net/",
    image: "/projects/wordle.png",
  },
  {
    slug: "pokemon-gacha",
    name: "pokemon-gacha",
    stack: ["React", "TypeScript", "Vite", "PokeAPI"],
    repo: "https://github.com/matias-ortubia/pokegacha-react",
    demo: "https://pokegacha.vercel.app/",
    image: "/projects/pokegacha.png",
  }
];
