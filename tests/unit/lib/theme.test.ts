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
