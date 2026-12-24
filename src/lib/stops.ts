// Navegación "siguiente / anterior" con el teclado (j / k).
//
// Las paradas son, en orden de la página: cada sección y, dentro de Experiencia
// y Proyectos, cada ítem. Así se recorren los ítems uno por uno y recién al
// terminar se pasa a la sección siguiente.

// Ítems de las secciones que se recorren de a uno. El primero ya está a la vista
// al llegar a la sección, así que no cuenta como parada aparte.
const ITEM_SELECTORS: Record<string, string> = {
  experience: "article",
  projects: '[data-interactive="true"]',
};

export type Stop = { element: HTMLElement; sectionId?: string };

export function collectStops(sectionIds: readonly string[]): Stop[] {
  const stops: Stop[] = [];
  for (const id of sectionIds) {
    const section = document.getElementById(id);
    if (!section) continue;
    stops.push({ element: section, sectionId: id });
    const selector = ITEM_SELECTORS[id];
    if (selector) {
      section
        .querySelectorAll<HTMLElement>(selector)
        .forEach((item, index) => index > 0 && stops.push({ element: item }));
    }
  }
  return stops;
}

type PickInput = {
  // Posición de cada parada (ya limitada a lo que se puede scrollear).
  tops: readonly number[];
  scrollY: number;
  direction: 1 | -1;
  // Parada a la que se saltó la última vez, si todavía sigue vigente.
  lastIndex?: number;
  tolerance?: number;
};

// Devuelve el índice de la parada a la que ir, o null si no hay más.
export function pickStop({
  tops,
  scrollY,
  direction,
  lastIndex,
  tolerance = 8,
}: PickInput): number | null {
  let current = lastIndex ?? -1;
  if (lastIndex === undefined) {
    // Sin saltos previos: la última parada que ya quedó atrás o arriba.
    tops.forEach((top, index) => {
      if (top <= scrollY + tolerance) current = index;
    });
  }
  const next = current + direction;
  return next >= 0 && next < tops.length ? next : null;
}

// --- Parte con DOM ---

let last: { index: number; at: number } | null = null;
// Pasado este tiempo (o si la persona scrolleó por su cuenta) se vuelve a
// calcular dónde está.
const IN_FLIGHT_MS = 900;
const STAY_PX = 40;

const FOCUSABLE = "a[href], button:not([disabled])";

// El control enfocado de una tarjeta mantiene su borde prendido. Se suelta al
// usar el mouse o el dedo, o al ir a otra parte con el teclado.
let focused: HTMLElement | null = null;

export function clearStopFocus() {
  if (focused && document.activeElement === focused) focused.blur();
  focused = null;
}

export function stepThroughPage(
  direction: 1 | -1,
  sectionIds: readonly string[],
): boolean {
  const stops = collectStops(sectionIds);
  if (stops.length === 0) return false;

  const root = document.documentElement;
  const padding = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
  const maxScroll = root.scrollHeight - window.innerHeight;
  const tops = stops.map(({ element }) =>
    Math.min(
      Math.max(
        element.getBoundingClientRect().top + window.scrollY - padding,
        0,
      ),
      Math.max(maxScroll, 0),
    ),
  );

  const recent =
    last !== null &&
    last.index < stops.length &&
    (performance.now() - last.at < IN_FLIGHT_MS ||
      Math.abs(window.scrollY - tops[last.index]) <= STAY_PX);

  const index = pickStop({
    tops,
    scrollY: window.scrollY,
    direction,
    lastIndex: recent ? last!.index : undefined,
  });
  if (index === null) return false;

  last = { index, at: performance.now() };
  const { element, sectionId } = stops[index];

  clearStopFocus();
  if (sectionId) {
    // Mismo recorrido que el menú: el scroll y la sección marcada coinciden.
    const link = document.querySelector<HTMLAnchorElement>(
      `nav a[href="#${sectionId}"]`,
    );
    if (link) link.click();
    else element.scrollIntoView();
  } else {
    element.scrollIntoView({ block: "start" });
    // Enfocar un control de la tarjeta prende su borde (Panel.module.css) y
    // permite distinguir tarjetas que comparten la misma fila.
    const control = element.querySelector<HTMLElement>(FOCUSABLE);
    control?.focus({ preventScroll: true });
    if (control) {
      focused = control;
      for (const type of ["wheel", "pointerdown", "touchstart"])
        window.addEventListener(type, clearStopFocus, {
          once: true,
          passive: true,
        });
    }
  }
  return true;
}
