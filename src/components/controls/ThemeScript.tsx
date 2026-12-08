"use client";

import { useLayoutEffect, useSyncExternalStore } from "react";

const subscribe = () => () => {};

function applyStoredTheme() {
  try {
    const stored = window.localStorage.getItem("theme");
    if (stored === "light" || stored === "dark") {
      document.documentElement.dataset.theme = stored;
    }
  } catch {
    // storage bloqueado: queda el tema por defecto
  }
}

// Mantiene el tema elegido en dos momentos distintos:
//
// 1. Carga de la página: un <script> inline lo aplica antes del primer
//    pintado (sin parpadeo). Solo se renderiza en el servidor y durante la
//    hidratación: React 19 avisa con un error si crea un <script> del lado
//    del cliente, y eso pasaría en cada remontaje del layout.
//
// 2. Cambio de idioma: [locale] es un parámetro de la ruta, así que el layout
//    se vuelve a montar y React reinicia los atributos de <html>. El script
//    ya no corre, por eso el layout effect vuelve a aplicar el tema guardado
//    (antes del pintado, sin parpadeo).
export default function ThemeScript({ code }: { code: string }) {
  const shouldRenderScript = useSyncExternalStore(
    subscribe,
    () => false, // snapshot del cliente
    () => true, // snapshot del servidor y de la hidratación
  );

  useLayoutEffect(() => {
    applyStoredTheme();
  }, []);

  if (!shouldRenderScript) return null;

  return <script dangerouslySetInnerHTML={{ __html: code }} />;
}
