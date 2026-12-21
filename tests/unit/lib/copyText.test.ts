import { afterEach, describe, expect, it, vi } from "vitest";
import { copyText } from "@/lib/copyText";

afterEach(() => {
  vi.restoreAllMocks();
  document.execCommand = undefined as never;
});

describe("copyText", () => {
  it("usa la API del portapapeles cuando está disponible", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText } });

    await expect(copyText("hola")).resolves.toBe(true);
    expect(writeText).toHaveBeenCalledWith("hola");
  });

  it("cae a un textarea temporal si la API falla", async () => {
    Object.assign(navigator, {
      clipboard: { writeText: vi.fn().mockRejectedValue(new Error("http")) },
    });
    document.execCommand = vi.fn().mockReturnValue(true);

    await expect(copyText("hola")).resolves.toBe(true);
    expect(document.execCommand).toHaveBeenCalledWith("copy");
    expect(document.querySelector("textarea")).toBeNull(); // se limpia
  });

  it("devuelve false si nada funciona", async () => {
    Object.assign(navigator, {
      clipboard: { writeText: vi.fn().mockRejectedValue(new Error("x")) },
    });
    document.execCommand = vi.fn().mockReturnValue(false);

    await expect(copyText("hola")).resolves.toBe(false);
  });
});
