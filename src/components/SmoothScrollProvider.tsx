"use client";

import { useEffect, type ReactNode } from "react";
import Lenis from "lenis";

export default function SmoothScrollProvider({
  children,
}: {
  children: ReactNode;
}) {
  useEffect(() => {
    const lenis = new Lenis({
      autoRaf: true,
      // Feel free to tune duration/easing once the rest of the design is
      // in place — this is a sensible, not-too-slow default.
      duration: 1.1,
    });

    return () => {
      lenis.destroy();
    };
  }, []);

  return <>{children}</>;
}
