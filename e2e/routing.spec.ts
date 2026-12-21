import { expect, test } from "@playwright/test";

test.describe("rutas e idiomas", () => {
  // La raíz redirige según el idioma del navegador (Accept-Language).
  for (const [browserLocale, expected] of [
    ["es-AR", "es"],
    ["en-US", "en"],
    ["ja-JP", "ja"],
    ["fr-FR", "es"], // idioma sin traducción: cae al por defecto
  ] as const) {
    test.describe(`navegador en ${browserLocale}`, () => {
      test.use({ locale: browserLocale });
      test(`la raíz redirige a /${expected}`, async ({ page }) => {
        await page.goto("/");
        await expect(page).toHaveURL(new RegExp(`/${expected}$`));
        await expect(page.locator("html")).toHaveAttribute("lang", expected);
      });
    });
  }

  for (const locale of ["es", "en", "ja"]) {
    test(`/${locale} carga con su idioma y un único h1`, async ({ page }) => {
      const response = await page.goto(`/${locale}`);
      expect(response?.status()).toBe(200);
      await expect(page.locator("html")).toHaveAttribute("lang", locale);
      await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    });
  }

  test("cambiar de idioma conserva la página y actualiza <html lang>", async ({
    page,
  }) => {
    await page.goto("/es");
    await page.getByRole("button", { name: "en", exact: true }).first().click();
    await expect(page).toHaveURL(/\/en$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
  });

  test("tiene metadatos SEO por idioma", async ({ page }) => {
    await page.goto("/en");
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      /\/en$/,
    );
    const alternates = await page
      .locator('link[rel="alternate"][hreflang]')
      .evaluateAll((els) => els.map((e) => e.getAttribute("hreflang")));
    expect(alternates).toEqual(
      expect.arrayContaining(["es", "en", "ja", "x-default"]),
    );
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      "content",
      /og-en\.png$/,
    );
  });

  test("sitemap y robots responden", async ({ request }) => {
    const sitemap = await request.get("/sitemap.xml");
    expect(sitemap.status()).toBe(200);
    const body = await sitemap.text();
    for (const l of ["es", "en", "ja"]) expect(body).toContain(`/${l}</loc>`);

    const robots = await request.get("/robots.txt");
    expect(robots.status()).toBe(200);
    expect(await robots.text()).toMatch(/sitemap/i);
  });
});

test.describe("página 404", () => {
  for (const path of ["/es/no-existe", "/en/a/b/c", "/ja/zzz"]) {
    test(`${path} responde 404 con la página personalizada`, async ({
      page,
    }) => {
      const response = await page.goto(path);
      expect(response?.status()).toBe(404);
      await expect(page.getByRole("heading", { name: "404" })).toBeVisible();
      await expect(page.locator("main").getByRole("alert")).toContainText(path);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
        "content",
        /noindex/,
      );
    });
  }

  test.describe("URL sin idioma", () => {
    test.use({ locale: "es-AR" });
    test("pasa por el idioma del navegador y da 404", async ({ page }) => {
      const response = await page.goto("/algo");
      expect(response?.status()).toBe(404);
      await expect(page).toHaveURL(/\/es\/algo$/);
    });
  });

  // Estas rutas no pasan por el middleware (tienen punto). Antes daban 500.
  for (const path of ["/llms.txt", "/wp-login.php", "/foo.txt", "/es/x.php"]) {
    test(`${path} responde 404 y no 500`, async ({ request }) => {
      const response = await request.get(path);
      expect(response.status()).toBe(404);
    });
  }

  test("el botón vuelve a la home", async ({ page }) => {
    await page.goto("/en/nope");
    await page.getByRole("link", { name: /back to home/i }).click();
    await expect(page).toHaveURL(/\/en$/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("el sidebar lleva a una sección de la home", async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, "el sidebar es de desktop");
    await page.goto("/es/nope");
    await page
      .locator("aside nav")
      .getByRole("link", { name: "Proyectos" })
      .click();
    await expect(page).toHaveURL(/\/es#projects$/);
    await expect(page.locator("#projects")).toBeInViewport();
  });
});
