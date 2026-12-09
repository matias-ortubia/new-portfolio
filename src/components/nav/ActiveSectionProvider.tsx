"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { sectionIds, type SectionId } from "@/data/site";

const ActiveSectionContext = createContext<SectionId>("home");

export function useActiveSection() {
  return useContext(ActiveSectionContext);
}

// Scroll-spy único para toda la página: lo leen el nav del sidebar, la barra
// mobile y el CSS de los paneles (vía el atributo data-active).
export default function ActiveSectionProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [active, setActive] = useState<SectionId>("home");

  useEffect(() => {
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    if (elements.length === 0) return;

    // La sección activa es la última cuyo borde superior ya llegó a la zona de
    // arriba de la pantalla: la misma donde cae una sección al hacer clic en el
    // nav (scroll-padding-top del CSS, más un margen). Con una línea más abajo,
    // una sección corta (Skills en desktop) quedaba "pasada" por la siguiente
    // apenas se anclaba arriba, y el nav marcaba la equivocada.
    // Se recalcula en cada scroll en lugar de depender de IntersectionObserver:
    // este solo avisa cuando una sección entra o sale, y al subir desde el final
    // proyectos ya "estaba dentro" y nunca volvía a avisar.
    const MARGIN = 16;
    let frame = 0;
    let current: string = elements[0].id;
    const last = elements[elements.length - 1];

    const update = () => {
      frame = 0;
      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 4;

      let next = elements[0].id;
      if (atBottom) {
        // Al llegar al final, la última sección puede no alcanzar la línea.
        next = last.id;
      } else {
        const padding =
          parseFloat(
            getComputedStyle(document.documentElement).scrollPaddingTop,
          ) || 0;
        const line = padding + MARGIN;
        for (const el of elements) {
          if (el.getBoundingClientRect().top <= line) next = el.id;
        }
        // Al subir desde el final, la última sección sigue activa mientras
        // quede alguna parte visible en pantalla.
        if (
          current === last.id &&
          next !== last.id &&
          last.getBoundingClientRect().top < window.innerHeight
        ) {
          next = last.id;
        }
      }
      current = next;
      setActive(current as SectionId);
    };

    const schedule = () => {
      if (frame === 0) frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);

    return () => {
      if (frame !== 0) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  useEffect(() => {
    document
      .querySelectorAll<HTMLElement>('[data-panel="section"]')
      .forEach((el) => {
        el.dataset.active = String(el.id === active);
      });
  }, [active]);

  return (
    <ActiveSectionContext.Provider value={active}>
      {children}
    </ActiveSectionContext.Provider>
  );
}
