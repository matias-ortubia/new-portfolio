import { describe, expect, it } from "vitest";
import { colorschemes } from "@/data/colorschemes";
import {
  buildEntries,
  filterEntries,
  normalizeQuery,
  suggestCompletion,
} from "@/components/commandPalette/commands";

const base = {
  sections: ["home", "about", "projects"],
  projects: [
    { slug: "pokemon-gacha", name: "Pokémon Gacha" },
    { slug: "wordle-app", name: "Wordle App" },
  ],
  locales: ["es", "en", "ja"],
  localeNames: { es: "español", en: "English", ja: "日本語" },
  schemes: colorschemes,
  currentScheme: "catppuccin",
  currentTheme: "dark" as const,
  hasLight: true,
  links: {
    github: "https://github.com/x",
    linkedin: "https://linkedin.com/in/x",
  },
};
const entries = (over = {}) => buildEntries({ ...base, ...over });
const texts = (list: { text: string }[]) => list.map((e) => e.text);

describe("buildEntries", () => {
  it("genera un comando por sección, idioma y esquema", () => {
    const all = texts(entries());
    expect(all).toContain("goto projects");
    expect(all).toContain("lang ja");
    expect(all).toContain("colorscheme monokai");
    expect(all).toContain("cv");
    expect(all).toContain("quit");
  });

  it("solo ofrece variantes dark/light para esquemas con dos modos", () => {
    const all = texts(entries());
    expect(all).toContain("colorscheme gruvbox light");
    expect(all).toContain("colorscheme gruvbox dark");
    expect(all).not.toContain("colorscheme monokai light");
    expect(all).not.toContain("colorscheme monokai dark");
  });

  it("marca el esquema y el modo actuales", () => {
    const current = entries({ currentScheme: "gruvbox", currentTheme: "light" })
      .filter((e) => e.current)
      .map((e) => e.text);
    expect(current).toEqual([
      "theme light",
      "colorscheme gruvbox",
      "colorscheme gruvbox light",
    ]);
  });

  it("en un esquema solo oscuro, el modo claro queda deshabilitado", () => {
    const list = entries({ currentScheme: "monokai", hasLight: false });
    const get = (text: string) => list.find((e) => e.text === text)!;
    expect(get("theme light").disabled).toMatchObject({
      key: "noLight",
      name: "Monokai",
    });
    expect(get("theme toggle").disabled).toBeDefined();
    expect(get("theme dark").disabled).toBeUndefined();
  });
});

describe("filterEntries", () => {
  const list = entries();

  it("sin texto resume cada grupo en una sola fila, sin listar los esquemas", () => {
    const shown = filterEntries(list, "");
    expect(texts(shown)).toEqual([
      "help",
      "goto ",
      "project ",
      "lang ",
      "theme ",
      "colorscheme ",
      "colorscheme list",
      "cv",
      "email",
      "github",
      "linkedin",
      "top",
      "quit",
    ]);
    expect(shown.find((e) => e.text === "goto ")?.label).toBe("goto <section>");
    expect(filterEntries(list, " : ")).toHaveLength(shown.length);
  });

  it("con 'colorscheme ' solo ofrece el grupo y 'list', no los esquemas", () => {
    expect(texts(filterEntries(list, "colorscheme "))).toEqual([
      "colorscheme ",
      "colorscheme list",
    ]);
  });

  it("al escribir el nombre aparecen los esquemas que coinciden", () => {
    expect(texts(filterEntries(list, "colorscheme mon"))).toEqual([
      "colorscheme monokai",
    ]);
  });

  it("goto y lang listan sus opciones apenas se pasa al argumento", () => {
    expect(texts(filterEntries(list, "goto "))).toEqual([
      "goto home",
      "goto about",
      "goto projects",
    ]);
    expect(texts(filterEntries(list, "lang "))).toEqual([
      "lang es",
      "lang en",
      "lang ja",
    ]);
  });

  it("escribir solo el argumento también encuentra la opción", () => {
    expect(texts(filterEntries(list, "about"))).toEqual(["goto about"]);
    expect(texts(filterEntries(list, "monokai"))).toEqual([
      "colorscheme monokai",
    ]);
  });

  it("'pro' ofrece el grupo project y la sección projects", () => {
    expect(texts(filterEntries(list, "pro"))).toEqual([
      "project ",
      "goto projects",
    ]);
  });

  it("'colorscheme list' y 'colorschemes' listan los esquemas", () => {
    for (const typed of ["colorscheme list", "colorschemes"]) {
      expect(filterEntries(list, typed)[0].action).toEqual({ type: "schemes" });
    }
  });

  it("'help' (o 'h' y '?') muestra la ayuda", () => {
    for (const typed of ["help", "h", "?"]) {
      expect(filterEntries(list, typed)[0].action).toEqual({ type: "help" });
    }
  });

  it("ignora los dos puntos iniciales y las mayúsculas", () => {
    expect(texts(filterEntries(list, ":ColorScheme nord"))[0]).toBe(
      "colorscheme nord",
    );
  });

  it("acepta abreviaturas como en Vim", () => {
    expect(texts(filterEntries(list, "colo gruv"))[0]).toBe(
      "colorscheme gruvbox",
    );
    expect(texts(filterEntries(list, "go about"))).toEqual(["goto about"]);
  });

  it('"colo" suelto sigue completando "colorscheme"', () => {
    expect(normalizeQuery("colo")).toBe("colo");
    const shown = filterEntries(list, "colo");
    expect(texts(shown)).toEqual(["colorscheme ", "colorscheme list"]);
  });

  it("encuentra por alias (groovebox → gruvbox)", () => {
    expect(texts(filterEntries(list, "colorscheme groovebox"))).toEqual([
      "colorscheme gruvbox",
      "colorscheme gruvbox dark",
      "colorscheme gruvbox light",
    ]);
  });

  it("el esquema pelado va antes que sus variantes", () => {
    const result = texts(filterEntries(list, "colorscheme github"));
    expect(result[0]).toBe("colorscheme github");
  });

  it("permite escribir solo el modo: 'colorscheme light'", () => {
    const result = texts(filterEntries(list, "colorscheme light"));
    expect(result.length).toBeGreaterThan(3);
    expect(result.every((t) => t.endsWith("light"))).toBe(true);
  });

  it("abre el detalle de un proyecto por slug o por nombre", () => {
    expect(texts(filterEntries(list, "project wor"))[0]).toBe(
      "project wordle-app",
    );
    expect(texts(filterEntries(list, "proj pokémon"))[0]).toBe(
      "project pokemon-gacha",
    );
    expect(texts(filterEntries(list, "project wordle app"))[0]).toBe(
      "project wordle-app",
    );
    expect(filterEntries(list, "project wordle-app")[0].action).toEqual({
      type: "project",
      slug: "wordle-app",
    });
  });

  it("sin proyectos con detalle en la página, no hay comando project", () => {
    const none = entries({ projects: [] });
    expect(texts(none).some((t) => t.startsWith("project"))).toBe(false);
  });

  it("lo escrito tal cual va primero (para repetir comandos del historial)", () => {
    expect(texts(filterEntries(list, "goto about"))[0]).toBe("goto about");
    expect(texts(filterEntries(list, "colorscheme gruvbox"))[0]).toBe(
      "colorscheme gruvbox",
    );
  });

  it("la 'q' cierra, como en Vim", () => {
    expect(texts(filterEntries(list, ":q"))[0]).toBe("quit");
  });

  it("sin coincidencias devuelve una lista vacía", () => {
    expect(filterEntries(list, "xyz123")).toEqual([]);
    expect(filterEntries(list, "colorscheme monokai light")).toEqual([]);
  });
});

describe("suggestCompletion (texto gris)", () => {
  const list = entries();
  const suggest = (typed: string, history: string[] = []) =>
    suggestCompletion(list, history, typed);

  it("completa con lo que tienen en común las opciones", () => {
    expect(suggest("colo")).toBe("colorscheme");
    expect(suggest("go")).toBe("goto ");
  });

  it("considera TODAS las opciones, también los esquemas que no se listan", () => {
    expect(suggest("colorscheme mo")).toBe("colorscheme monokai");
    expect(suggest("colorscheme noo")).toBe("");
    expect(suggest("colorscheme ever")).toBe("colorscheme everforest");
  });

  it("si hay varias sin nada en común, propone la primera", () => {
    expect(suggest("colorscheme g")).toBe("colorscheme gruvbox");
  });

  it("completa alias", () => {
    expect(suggest("colorscheme groo")).toBe("colorscheme groovebox");
  });

  it("prefiere lo que se ejecutó antes", () => {
    expect(suggest("colorscheme g", ["colorscheme github"])).toBe(
      "colorscheme github",
    );
  });

  it("ignora comandos del historial que ya no existen", () => {
    expect(suggest("project w", ["project viejo"])).toBe("project wordle");
  });

  it("no sugiere nada sin texto, con espacios al principio o si ya está completo", () => {
    expect(suggest("")).toBe("");
    expect(suggest(" goto")).toBe("");
    expect(suggest("cv")).toBe("");
    expect(suggest("colorscheme gruvbox")).toBe("colorscheme gruvbox dark");
  });

  it("con una abreviatura no inventa nada (Tab la resuelve con la lista)", () => {
    expect(suggest("colo gr")).toBe("");
  });
});
