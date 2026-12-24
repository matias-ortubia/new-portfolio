import { describe, expect, it } from "vitest";
import { colorschemes } from "@/data/colorschemes";
import {
  buildEntries,
  filterEntries,
  normalizeQuery,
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

  it("sin texto devuelve todo", () => {
    expect(filterEntries(list, "")).toHaveLength(list.length);
    expect(filterEntries(list, " : ")).toHaveLength(list.length);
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
    expect(
      filterEntries(list, "colo").every((e) =>
        e.text.startsWith("colorscheme"),
      ),
    ).toBe(true);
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
