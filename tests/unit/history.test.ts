import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  MAX_HISTORY,
  loadHistory,
  pushHistory,
  saveHistory,
} from "@/components/commandPalette/history";

beforeEach(() => {
  window.localStorage.clear();
  vi.restoreAllMocks();
  saveHistory([]); // limpia el respaldo en memoria
});

describe("pushHistory", () => {
  it("pone lo último primero", () => {
    expect(pushHistory(["a", "b"], "c")).toEqual(["c", "a", "b"]);
  });

  it("no repite: el comando repetido sube al principio", () => {
    expect(pushHistory(["a", "b", "c"], "b")).toEqual(["b", "a", "c"]);
  });

  it("guarda como mucho MAX_HISTORY comandos", () => {
    const many = Array.from({ length: MAX_HISTORY }, (_, i) => `c${i}`);
    const next = pushHistory(many, "nuevo");
    expect(next).toHaveLength(MAX_HISTORY);
    expect(next[0]).toBe("nuevo");
    expect(next).not.toContain(`c${MAX_HISTORY - 1}`);
  });
});

describe("loadHistory / saveHistory", () => {
  it("guarda y recupera", () => {
    saveHistory(["theme light", "goto about"]);
    expect(loadHistory()).toEqual(["theme light", "goto about"]);
  });

  it("ignora datos corruptos", () => {
    window.localStorage.setItem("palette-history", "{no es json");
    expect(loadHistory()).toEqual([]);
    window.localStorage.setItem("palette-history", '{"a":1}');
    expect(loadHistory()).toEqual([]);
    window.localStorage.setItem("palette-history", '["ok", 3, null]');
    expect(loadHistory()).toEqual(["ok"]);
  });

  it("con el storage bloqueado, el historial dura la visita", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    saveHistory(["lang en"]);
    expect(loadHistory()).toEqual(["lang en"]);
  });
});
