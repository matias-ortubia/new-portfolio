import { describe, expect, it } from "vitest";
import { shapeRatio, shapes } from "@/lib/shapes";

describe("shapeRatio", () => {
  it("usa 16:9 por defecto", () => {
    expect(shapeRatio()).toEqual({ width: 16, height: 9, ratio: 16 / 9 });
  });

  it("calcula la proporción de cada forma", () => {
    for (const [key, [w, h]] of Object.entries(shapes)) {
      expect(shapeRatio(key as keyof typeof shapes).ratio).toBeCloseTo(w / h);
    }
  });

  it('"wide" y "tall" son atajos de 16:9 y 9:16', () => {
    expect(shapeRatio("wide")).toEqual(shapeRatio("16:9"));
    expect(shapeRatio("tall")).toEqual(shapeRatio("9:16"));
  });
});
