"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "@/i18n/navigation";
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
  // El provider vive en el layout y no se remonta al navegar. Hay que volver a
  // buscar las secciones cuando cambia la ruta (p. ej. de la 404 a la home).
  const pathname = usePathname();

  useEffect(() => {
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    if (elements.length === 0) return;

    const last = elements[elements.length - 1];
    // Sección que cruzó la franja angosta (35%-45% desde arriba) por última vez.
    let band = elements[0].id;
    // Sección elegida con un clic en el nav: queda marcada hasta que la
    // persona vuelve a scrollear por su cuenta (rueda, touch, teclado o barra).
    let locked: string | null = null;

    const atBottom = () =>
      window.innerHeight + window.scrollY >=
      document.documentElement.scrollHeight - 4;

    const refresh = () => {
      if (locked) return;
      // Solo en el final de la página se fuerza la última sección (Contacto
      // puede ser demasiado corta para llegar a la franja). Apenas se despega
      // del final, vuelve a mandar la franja.
      setActive((atBottom() ? last.id : band) as SectionId);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) band = entry.target.id;
        }
        refresh();
      },
      { rootMargin: "-35% 0px -55% 0px" },
    );
    elements.forEach((el) => observer.observe(el));

    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element).closest?.("a[href*='#']");
      if (!(link instanceof HTMLAnchorElement)) return;
      const id = link.hash.slice(1);
      if (!elements.some((el) => el.id === id)) return;
      locked = id;
      setActive(id as SectionId);
    };

    const release = () => {
      if (locked === null) return;
      locked = null;
      refresh();
    };

    const userInputs = ["wheel", "touchstart", "keydown", "pointerdown"];

    refresh();
    window.addEventListener("scroll", refresh, { passive: true });
    document.addEventListener("click", onClick);
    userInputs.forEach((type) =>
      window.addEventListener(type, release, { passive: true }),
    );

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", refresh);
      document.removeEventListener("click", onClick);
      userInputs.forEach((type) => window.removeEventListener(type, release));
    };
  }, [pathname]);

  useEffect(() => {
    document
      .querySelectorAll<HTMLElement>('[data-panel="section"]')
      .forEach((el) => {
        el.dataset.active = String(el.id === active);
      });
  }, [active, pathname]);

  return (
    <ActiveSectionContext.Provider value={active}>
      {children}
    </ActiveSectionContext.Provider>
  );
}
