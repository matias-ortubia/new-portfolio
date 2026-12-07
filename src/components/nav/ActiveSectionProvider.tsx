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

    // Banda angosta en el medio del viewport: la sección que la cruza es la activa.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id as SectionId);
        }
      },
      { rootMargin: "-35% 0px -55% 0px" },
    );
    elements.forEach((el) => observer.observe(el));

    // Al llegar al final de la página, la última sección puede no cruzar la banda.
    const onScroll = () => {
      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 4;
      if (atBottom) setActive(sectionIds[sectionIds.length - 1]);
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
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
