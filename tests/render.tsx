import type { ReactElement } from "react";
import { render } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import es from "@/messages/es.json";
import en from "@/messages/en.json";
import ja from "@/messages/ja.json";

const all = { es, en, ja } as const;

// Renderiza un componente con las traducciones reales del proyecto.
export function renderWithIntl(
  ui: ReactElement,
  locale: keyof typeof all = "es",
) {
  return render(
    <NextIntlClientProvider locale={locale} messages={all[locale]}>
      {ui}
    </NextIntlClientProvider>,
  );
}

export { all as messages };
