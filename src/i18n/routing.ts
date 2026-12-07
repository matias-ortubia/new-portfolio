import { defineRouting } from "next-intl/routing";

// Para sumar otro idioma: una entrada acá, un archivo en /messages y,
// si hace falta, una etiqueta en LocaleSwitcher.
export const routing = defineRouting({
  locales: ["es", "en", "ja"],
  defaultLocale: "es",
  localePrefix: "always",
});

export type Locale = (typeof routing.locales)[number];
