"use client";

import { useEffect, type ReactNode } from "react";
import Lenis from "lenis";

export default function SmoothScrollProvider({
  children,
}: {
  children: ReactNode;
}) {
  useEffect(() => {
    // Quien pidió menos movimiento se queda con el scroll nativo.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const isDesktop = window.matchMedia("(min-width: 1024px)").matches;

    const lenis = new Lenis({
      autoRaf: true,
      duration: 1.1,
      // Los links "#seccion" scrollean suave; el offset deja libre la barra
      // superior en mobile y un margen chico en desktop.
      anchors: { offset: isDesktop ? -32 : -64 },
    });

    return () => lenis.destroy();
  }, []);

  return <>{children}</>;
}
