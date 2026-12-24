import { describe, expect, it } from "vitest";
import { pickStop } from "@/lib/stops";

// Paradas: home, about, skills, experience (0, 600, 1200, 1800), item 2 de
// experience (2300), projects (2900), tarjeta 2 (3400), tarjeta 3 (3400), contact (4000).
const tops = [0, 600, 1200, 1800, 2300, 2900, 3400, 3400, 4000];

describe("pickStop", () => {
  it("desde arriba, j va a la sección siguiente", () => {
    expect(pickStop({ tops, scrollY: 0, direction: 1 })).toBe(1);
  });

  it("k arriba de todo no hace nada", () => {
    expect(pickStop({ tops, scrollY: 0, direction: -1 })).toBeNull();
  });

  it("en el medio de una sección, j va a la siguiente parada y k a la que ya pasó", () => {
    expect(pickStop({ tops, scrollY: 700, direction: 1 })).toBe(2);
    expect(pickStop({ tops, scrollY: 700, direction: -1 })).toBe(0);
  });

  it("recorre los ítems de Experiencia antes de pasar a Proyectos", () => {
    expect(pickStop({ tops, scrollY: 1800, direction: 1 })).toBe(4); // item 2
    expect(pickStop({ tops, scrollY: 2300, direction: 1 })).toBe(5); // projects
  });

  it("con tolerancia: estar a pocos píxeles de una parada cuenta como estar en ella", () => {
    expect(pickStop({ tops, scrollY: 595, direction: 1 })).toBe(2);
    expect(pickStop({ tops, scrollY: 605, direction: -1 })).toBe(0);
  });

  it("tarjetas en la misma fila son paradas distintas si se recuerda la última", () => {
    expect(pickStop({ tops, scrollY: 3400, direction: 1, lastIndex: 6 })).toBe(
      7,
    );
    expect(pickStop({ tops, scrollY: 3400, direction: -1, lastIndex: 7 })).toBe(
      6,
    );
  });

  it("al final no hay más", () => {
    expect(pickStop({ tops, scrollY: 4000, direction: 1 })).toBeNull();
    expect(
      pickStop({ tops, scrollY: 100, direction: 1, lastIndex: 8 }),
    ).toBeNull();
  });

  it("sin paradas devuelve null", () => {
    expect(pickStop({ tops: [], scrollY: 0, direction: 1 })).toBeNull();
  });
});
