import { getRequestConfig } from "next-intl/server";
import { hasLocale } from "next-intl";
import { routing } from "./routing";
import en from "../messages/en.json";

type Messages = Record<string, unknown>;

// Mezcla en profundidad: lo que falte en un idioma cae al inglés.
// Así el japonés puede crecer de a poco sin mostrar claves rotas.
function merge(base: Messages, override: Messages): Messages {
  const out: Messages = { ...base };
  for (const [key, value] of Object.entries(override)) {
    const current = out[key];
    out[key] =
      value && typeof value === "object" && !Array.isArray(value) &&
      current && typeof current === "object" && !Array.isArray(current)
        ? merge(current as Messages, value as Messages)
        : value;
  }
  return out;
}

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested)
    ? requested
    : routing.defaultLocale;

  const localized = (await import(`../messages/${locale}.json`)).default;

  return {
    locale,
    messages: locale === "en" ? en : merge(en, localized),
  };
});
