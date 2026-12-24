// Esquemas de color disponibles. Los colores viven en app/colorschemes.css (y
// el de Catppuccin, el esquema por defecto, en app/globals.css); acá solo está
// lo que el código necesita saber: el nombre y qué modos existen.
export type Mode = "dark" | "light";

export type Colorscheme = {
  id: string;
  // Nombre que se muestra.
  name: string;
  // Un esquema solo oscuro (por ejemplo Monokai) desactiva el botón de tema.
  modes: readonly Mode[];
  // Otros nombres con los que se lo puede escribir en la paleta.
  aliases?: readonly string[];
};

export const defaultScheme = "catppuccin";

export const colorschemes: readonly Colorscheme[] = [
  {
    id: "catppuccin",
    name: "Catppuccin",
    modes: ["dark", "light"],
    aliases: ["mocha", "latte"],
  },
  { id: "monokai", name: "Monokai", modes: ["dark"] },
  {
    id: "gruvbox",
    name: "Gruvbox",
    modes: ["dark", "light"],
    aliases: ["groovebox"],
  },
  { id: "github", name: "GitHub", modes: ["dark", "light"] },
  { id: "everforest", name: "Everforest", modes: ["dark", "light"] },
  { id: "solarized", name: "Solarized", modes: ["dark", "light"] },
  { id: "nord", name: "Nord", modes: ["dark"] },
  { id: "dracula", name: "Dracula", modes: ["dark"] },
  {
    id: "tokyonight",
    name: "Tokyo Night",
    modes: ["dark", "light"],
    aliases: ["tokyo-night", "tokyo"],
  },
];

export function findScheme(id: string | null | undefined) {
  return colorschemes.find((scheme) => scheme.id === id);
}

export function hasLightMode(id: string | null | undefined) {
  return findScheme(id)?.modes.includes("light") ?? true;
}
