import { expect, test } from "@playwright/test";

const sections = [
  "home",
  "about",
  "skills",
  "experience",
  "projects",
  "contact",
];

test.describe("secciones", () => {
  test("están todas en la página", async ({ page }) => {
    await page.goto("/es");
    for (const id of sections)
      await expect(page.locator(`#${id}`)).toBeAttached();
  });

  test("el link de Proyectos del nav lleva a la sección y la marca", async ({
    page,
    isMobile,
  }) => {
    await page.goto("/es");
    const nav = isMobile
      ? page.getByRole("navigation").last()
      : page.locator("aside nav");
    await nav.getByRole("link", { name: "Proyectos" }).click();

    await expect(page.locator("#projects")).toBeInViewport();
    await expect(nav.getByRole("link", { name: "Proyectos" })).toHaveAttribute(
      "aria-current",
      "location",
    );
  });

  test("al scrollear hasta el final queda marcada Contacto", async ({
    page,
    isMobile,
  }) => {
    await page.goto("/es");
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    const nav = isMobile
      ? page.getByRole("navigation").last()
      : page.locator("aside nav");
    await expect(nav.getByRole("link", { name: "Contacto" })).toHaveAttribute(
      "aria-current",
      "location",
    );
  });

  test("no hay scroll horizontal", async ({ page }) => {
    for (const locale of ["es", "en", "ja"]) {
      await page.goto(`/${locale}`);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      );
      expect(overflow, locale).toBe(false);
    }
  });
});
