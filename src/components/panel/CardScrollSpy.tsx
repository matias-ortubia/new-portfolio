"use client";

import { useEffect } from "react";

// En pantallas sin hover (celulares y tablets sin mouse) las tarjetas
// interactivas nunca se prenden salvo que se las toque. Este componente no
// dibuja nada: prende el borde (data-in-view) de la tarjeta que cruza la zona
// central de la pantalla mientras se scrollea, igual que los paneles de sección.
// El estilo está en Panel.module.css, dentro de @media (hover: none).
export default function CardScrollSpy() {
  useEffect(() => {
    if (!window.matchMedia("(hover: none)").matches) return;

    const cards = document.querySelectorAll<HTMLElement>(
      '[data-interactive="true"]',
    );
    if (cards.length === 0) return;

    let lit: Element | null = null;
    const light = (card: Element | null) => {
      if (card === lit) return;
      lit?.removeAttribute("data-in-view");
      card?.setAttribute("data-in-view", "true");
      lit = card;
    };

    // Franja angosta (35%–45% desde arriba), la misma que usan las secciones.
    const band = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) light(entry.target);
        }
      },
      { rootMargin: "-35% 0px -55% 0px" },
    );

    // Entre dos tarjetas la franja puede caer en el espacio vacío: la tarjeta
    // anterior queda prendida hasta que sale de la pantalla.
    const screen = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting && entry.target === lit) light(null);
      }
    });

    cards.forEach((card) => {
      band.observe(card);
      screen.observe(card);
    });

    return () => {
      band.disconnect();
      screen.disconnect();
      lit?.removeAttribute("data-in-view");
    };
  }, []);

  return null;
}
