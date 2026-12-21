import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { projects } from "@/data/projects";
import { shapes } from "@/lib/shapes";
import { routing } from "@/i18n/routing";
import { sectionIds, site } from "@/data/site";

const publicFile = (path: string) => join(process.cwd(), "public", path);

describe("datos del sitio", () => {
  it("las secciones no se repiten", () => {
    expect(new Set(sectionIds).size).toBe(sectionIds.length);
  });

  it("hay un CV por idioma y el PDF existe en /public", () => {
    for (const locale of routing.locales) {
      const path = site.cvPaths[locale];
      expect(path, locale).toBeTruthy();
      expect(existsSync(publicFile(path)), path).toBe(true);
    }
  });

  it("hay una imagen Open Graph por idioma", () => {
    for (const locale of routing.locales) {
      expect(existsSync(publicFile(`og-${locale}.png`)), locale).toBe(true);
    }
  });

  it("los proyectos tienen slug único y formas válidas", () => {
    const slugs = projects.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);

    const valid = [...Object.keys(shapes), "wide", "tall"];
    for (const project of projects) {
      if (project.shape) expect(valid).toContain(project.shape);
      for (const item of project.gallery ?? []) {
        if (typeof item !== "string" && item.shape)
          expect(valid).toContain(item.shape);
      }
    }
  });

  it("las imágenes de los proyectos existen en /public", () => {
    for (const project of projects) {
      const files = [
        project.image,
        ...(project.gallery ?? []).map((g) =>
          typeof g === "string" ? g : g.src,
        ),
      ].filter((f): f is string => Boolean(f));
      for (const file of files) {
        expect(existsSync(publicFile(file)), file).toBe(true);
      }
    }
  });
});
