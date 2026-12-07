export type Project = {
  slug: string; // también es la clave de la descripción en messages
  name: string;
  stack: string[];
  repo?: string;
  demo?: string;
  // Captura en /public/projects/<archivo> (16:9 recomendado). Sin imagen se
  // muestra un placeholder.
  image?: string;
};

// El primero se muestra destacado. TODO: completar repos, demos y capturas.
export const projects: Project[] = [
  {
    slug: "pokemon-gacha",
    name: "pokemon-gacha",
    stack: ["React", "TypeScript", "Vite", "PokeAPI"],
  },
  {
    slug: "wordle-app",
    name: "wordle-app",
    stack: ["PostgreSQL"],
  },
  {
    slug: "kanji-srs",
    name: "kanji-srs",
    stack: ["Angular"],
  },
];
