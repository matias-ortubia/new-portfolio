import { describe, expect, it } from "vitest";
import { messages } from "../render";
import { projects } from "@/data/projects";
import { sectionIds } from "@/data/site";
import { routing } from "@/i18n/routing";

type Tree = { [key: string]: Tree | string | unknown[] };

// Lista de rutas "a.b.c" de todas las hojas (los arrays cuentan como hoja).
function leaves(tree: Tree, prefix = ""): string[] {
  return Object.entries(tree).flatMap(([key, value]) =>
    value && typeof value === "object" && !Array.isArray(value)
      ? leaves(value as Tree, `${prefix}${key}.`)
      : [`${prefix}${key}`],
  );
}

function get(tree: Tree, path: string): unknown {
  return path
    .split(".")
    .reduce<unknown>((node, key) => (node as Tree | undefined)?.[key], tree);
}

const placeholders = (text: string) =>
  [...text.matchAll(/\{(\w+)[,}]/g)].map((m) => m[1]).sort();

const base = leaves(messages.es as Tree);

describe("traducciones", () => {
  it.each(routing.locales)("%s tiene las mismas claves que es", (locale) => {
    const keys = leaves(messages[locale] as Tree);
    expect(keys.filter((k) => !base.includes(k))).toEqual([]); // de más
    expect(base.filter((k) => !keys.includes(k))).toEqual([]); // faltantes
  });

  it.each(routing.locales)("%s no tiene textos vacíos", (locale) => {
    for (const key of leaves(messages[locale] as Tree)) {
      const value = get(messages[locale] as Tree, key);
      if (typeof value === "string") {
        expect(value.trim(), key).not.toBe("");
      }
    }
  });

  it("los placeholders ({path}, {n}...) coinciden en todos los idiomas", () => {
    for (const key of base) {
      const reference = get(messages.es as Tree, key);
      if (typeof reference !== "string") continue;
      for (const locale of routing.locales) {
        const value = get(messages[locale] as Tree, key);
        expect(placeholders(String(value)), `${locale}:${key}`).toEqual(
          placeholders(reference),
        );
      }
    }
  });

  it("cada sección tiene su nombre en el nav", () => {
    for (const locale of routing.locales) {
      for (const id of sectionIds) {
        expect(
          get(messages[locale] as Tree, `nav.${id}`),
          `${locale}:${id}`,
        ).toBeTypeOf("string");
      }
    }
  });

  it("cada proyecto tiene descripción en todos los idiomas", () => {
    for (const locale of routing.locales) {
      for (const { slug } of projects) {
        expect(
          get(messages[locale] as Tree, `projects.items.${slug}`),
          `${locale}:${slug}`,
        ).toBeDefined();
      }
    }
  });
});
