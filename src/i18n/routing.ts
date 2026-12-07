import { defineRouting } from "next-intl/routing";

// Locales are listed in the order they should be offered in the language
// switcher. Adding Japanese later is just one more entry here + one more
// file in /messages + (optionally) a JP-specific font — nothing else in
// the app needs to change.
export const routing = defineRouting({
  locales: ["es", "en"],
  defaultLocale: "es",
  localePrefix: "always",
});

export type Locale = (typeof routing.locales)[number];
