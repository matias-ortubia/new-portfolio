import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { colorschemes, defaultScheme } from "@/data/colorschemes";

const read = (file: string) =>
  readFileSync(join(process.cwd(), "src/app", file), "utf8");

type Tokens = Record<string, string>;

type Blocks = Record<string, Tokens>;

// Esquemas extra: [data-scheme="x"][data-theme="light"] (claro) y
// [data-scheme="x"]:not([data-theme="light"]) (oscuro).
const extraDark: Blocks = {};
const extraLight: Blocks = {};
for (const m of read("colorschemes.css").matchAll(
  /\[data-scheme="([\w-]+)"\](:not\(\[data-theme="light"\]\)|\[data-theme="light"\])\s*\{([^}]*)\}/g,
)) {
  const tokens: Tokens = {};
  for (const [, name, value] of m[3].matchAll(
    /--color-([\w-]+):\s*(#[0-9a-f]{6})/gi,
  ))
    tokens[name] = value.toLowerCase();
  (m[2].startsWith(":not") ? extraDark : extraLight)[m[1]] = tokens;
}

// Catppuccin (por defecto) vive en globals.css.
const globals = read("globals.css");
const grab = (re: RegExp) => {
  const tokens: Tokens = {};
  for (const [, name, value] of (globals.match(re)?.[1] ?? "").matchAll(
    /--color-([\w-]+):\s*(#[0-9a-f]{6})/gi,
  ))
    tokens[name] = value.toLowerCase();
  return tokens;
};
extraDark[defaultScheme] = grab(/:root,\s*\[data-theme="dark"\]\s*\{([^}]*)\}/);
extraLight[defaultScheme] = grab(/\n\[data-theme="light"\]\s*\{([^}]*)\}/);

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const cases = colorschemes.flatMap((scheme) =>
  scheme.modes.map((mode) => ({
    label: `${scheme.id} (${mode})`,
    tokens: (mode === "dark" ? extraDark : extraLight)[scheme.id],
  })),
);

describe("esquemas de color", () => {
  it("cada esquema declarado tiene sus bloques de CSS, y no sobran", () => {
    for (const scheme of colorschemes) {
      expect(extraDark[scheme.id], `${scheme.id} oscuro`).toBeDefined();
      expect(extraLight[scheme.id] !== undefined, `${scheme.id} claro`).toBe(
        scheme.modes.includes("light"),
      );
    }
    const ids = new Set(colorschemes.map((s) => s.id));
    for (const id of [...Object.keys(extraDark), ...Object.keys(extraLight)])
      expect(
        ids.has(id),
        `${id} está en el CSS pero no en colorschemes.ts`,
      ).toBe(true);
  });

  it("los ids y alias no se repiten", () => {
    const names = colorschemes.flatMap((s) => [s.id, ...(s.aliases ?? [])]);
    expect(new Set(names).size).toBe(names.length);
  });

  it.each(cases)("$label define todos los tokens", ({ tokens }) => {
    for (const name of [
      "bg",
      "border",
      "border-active",
      "text",
      "text-muted",
      "accent",
      "cursor",
      "info",
      "link",
    ])
      expect(tokens[name], name).toMatch(/^#[0-9a-f]{6}$/);
  });

  // Lighthouse marca contraste bajo en textos: 4.5:1 es el mínimo de WCAG AA.
  it.each(cases)(
    "$label: los textos llegan a 4.5:1 sobre el fondo",
    ({ tokens }) => {
      for (const name of ["text", "text-muted", "accent", "info", "link"])
        expect(
          contrast(tokens[name], tokens.bg),
          `${name} ${tokens[name]} sobre ${tokens.bg}`,
        ).toBeGreaterThanOrEqual(4.5);
    },
  );

  it.each(cases)(
    "$label: el borde activo (3:1) y el cursor (2.5:1) se distinguen",
    ({ tokens }) => {
      // El cursor del hero es decorativo: el peach original de Latte da 2.6:1.
      expect(contrast(tokens.cursor, tokens.bg)).toBeGreaterThanOrEqual(2.5);
      expect(
        contrast(tokens["border-active"], tokens.bg),
      ).toBeGreaterThanOrEqual(3);
    },
  );
});
