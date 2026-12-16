export const shapes = {
  "16:9": [16, 9], // pantalla de escritorio / video (por defecto)
  "16:10": [16, 10], // notebooks
  "2:1": [2, 1], // ventana de navegador ancha
  "4:3": [4, 3], // tablets en horizontal, apps más cuadradas
  "1:1": [1, 1], // cuadrada
  "9:16": [9, 16], // celular vertical
  "9:19.5": [9, 19.5], // celulares actuales (iPhone, Android modernos)
} as const;

// "wide" y "tall" se mantienen como atajos de 16:9 y 9:16.
export type Shape = keyof typeof shapes | "wide" | "tall";

export function shapeRatio(shape: Shape = "16:9"): {
  width: number;
  height: number;
  ratio: number;
} {
  const key = shape === "wide" ? "16:9" : shape === "tall" ? "9:16" : shape;
  const [width, height] = shapes[key];
  return { width, height, ratio: width / height };
}
