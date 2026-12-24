import { beforeEach, describe, expect, it, vi } from "vitest";
import { getTheme, toggleTheme } from "@/lib/theme";

beforeEach(() => {
  delete document.documentElement.dataset.theme;
  window.localStorage.clear();
});

describe("theme", () => {
  it("el tema por defecto es oscuro", () => {
    expect(getTheme()).toBe("dark");
  });

  it("alterna entre oscuro y claro y lo guarda", () => {
    expect(toggleTheme()).toBe("light");
    expect(document.documentElement.dataset.theme).toBe("light");
    expect(window.localStorage.getItem("theme")).toBe("light");

    expect(toggleTheme()).toBe("dark");
    expect(window.localStorage.getItem("theme")).toBe("dark");
  });

  it("cambia el tema aunque el storage esté bloqueado", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    expect(toggleTheme()).toBe("light");
    expect(getTheme()).toBe("light");
    vi.restoreAllMocks();
  });
});

import {
  applyStored,
  getScheme,
  setScheme,
  setTheme,
  themeInitScript,
} from "@/lib/theme";

describe("esquemas de color", () => {
  beforeEach(() => {
    delete document.documentElement.dataset.theme;
    delete document.documentElement.dataset.scheme;
    window.localStorage.clear();
  });

  it("cambia de esquema y lo guarda", () => {
    expect(setScheme("gruvbox", "light")).toBe(true);
    expect(document.documentElement.dataset.scheme).toBe("gruvbox");
    expect(document.documentElement.dataset.theme).toBe("light");
    expect(window.localStorage.getItem("scheme")).toBe("gruvbox");
  });

  it("el esquema por defecto no deja data-scheme", () => {
    setScheme("gruvbox");
    setScheme("catppuccin");
    expect(document.documentElement.dataset.scheme).toBeUndefined();
  });

  it("rechaza esquemas desconocidos y modos que no existen", () => {
    expect(setScheme("no-existe")).toBe(false);
    expect(setScheme("monokai", "light")).toBe(false);
    expect(window.localStorage.getItem("scheme")).toBeNull();
  });

  it("en un esquema solo oscuro se ve oscuro aunque se haya elegido claro", () => {
    setScheme("gruvbox", "light");
    setScheme("monokai");
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(window.localStorage.getItem("theme")).toBe("light"); // se recuerda
    expect(setTheme("light")).toBe(false);
    expect(toggleTheme()).toBe("dark");
    expect(window.localStorage.getItem("theme")).toBe("light");
  });

  it("al volver a un esquema con modo claro se recupera el claro", () => {
    setScheme("gruvbox", "light");
    setScheme("monokai");
    setScheme("github");
    expect(document.documentElement.dataset.theme).toBe("light");
  });

  it("ignora valores guardados inválidos", () => {
    window.localStorage.setItem("scheme", "basura");
    window.localStorage.setItem("theme", "basura");
    applyStored();
    expect(getScheme()).toBe("catppuccin");
    expect(getTheme()).toBe("dark");
  });

  it("sigue funcionando con el storage bloqueado", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    setScheme("nord");
    expect(getScheme()).toBe("nord");
    applyStored(); // p. ej. al remontarse el layout
    expect(getScheme()).toBe("nord");
    vi.restoreAllMocks();
    setScheme("catppuccin", "dark"); // limpia el respaldo en memoria
  });

  // El script inline (antes del primer pintado) tiene que dar lo mismo que applyStored().
  it.each([
    [null, null],
    ["gruvbox", "light"],
    ["monokai", "light"],
    ["monokai", "dark"],
    ["catppuccin", "light"],
    ["basura", "light"],
    ["nord", null],
  ])(
    "themeInitScript con scheme=%s theme=%s equivale a applyStored()",
    (scheme, theme) => {
      const run = (fn: () => void) => {
        delete document.documentElement.dataset.theme;
        delete document.documentElement.dataset.scheme;
        window.localStorage.clear();
        if (scheme) window.localStorage.setItem("scheme", scheme);
        if (theme) window.localStorage.setItem("theme", theme);
        fn();
        return { ...document.documentElement.dataset };
      };
      const viaScript = run(() => new Function(themeInitScript)());
      const viaLib = run(applyStored);
      expect(viaScript).toEqual(viaLib);
    },
  );
});
