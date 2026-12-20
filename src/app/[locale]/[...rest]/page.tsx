import { notFound } from "next/navigation";

// Atrapa cualquier URL con locale que no exista (/es/foo, /en/a/b) y dispara
// el not-found del locale, que se renderiza dentro del layout (con sidebar,
// traducciones y tema).
export default function CatchAll() {
  notFound();
}
