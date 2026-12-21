import { expect, test } from "@playwright/test";

type Node = Record<string, unknown> & { "@type": string };

async function jsonLd(page: import("@playwright/test").Page) {
  const raw = await page
    .locator('script[type="application/ld+json"]')
    .allTextContents();
  expect(raw, "debe haber un único bloque JSON-LD").toHaveLength(1);
  return JSON.parse(raw[0]) as { "@graph": Node[] };
}

test.describe("datos estructurados", () => {
  for (const locale of ["es", "en", "ja"]) {
    test(`/${locale} tiene Person y WebSite válidos`, async ({ page }) => {
      await page.goto(`/${locale}`);
      const { "@graph": graph } = await jsonLd(page);
      const person = graph.find((n) => n["@type"] === "Person")!;
      const website = graph.find((n) => n["@type"] === "WebSite")!;

      expect(person.name).toBeTruthy();
      expect(person.jobTitle).toBeTruthy();
      expect(String(person.url)).toMatch(new RegExp(`/${locale}$`));
      // Perfiles públicos: solo https, sin mailto.
      const sameAs = person.sameAs as string[];
      expect(sameAs.length).toBeGreaterThan(0);
      for (const url of sameAs) expect(url).toMatch(/^https:\/\//);

      expect(website.inLanguage).toBe(locale);
      expect(website.publisher).toEqual({ "@id": person["@id"] });
    });
  }

  test("la 404 no incluye datos estructurados", async ({ page }) => {
    await page.goto("/es/no-existe");
    await expect(
      page.locator('script[type="application/ld+json"]'),
    ).toHaveCount(0);
  });
});
