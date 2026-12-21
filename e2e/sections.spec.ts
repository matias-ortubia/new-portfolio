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

test.describe("desde la 404", () => {
  test("al ir a una sección el borde del panel sigue al scroll", async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, "el sidebar es de desktop");
    await page.goto("/es/no-existe");
    await page
      .locator("aside nav")
      .getByRole("link", { name: "Sobre mí" })
      .click();
    await expect(page).toHaveURL(/#about$/);
    await expect(page.locator("#about")).toHaveAttribute("data-active", "true");

    // Al scrollear por su cuenta, el marcado tiene que moverse.
    await expect(page.locator("#about")).toBeInViewport();
    await page.waitForTimeout(1000); // termina el scroll suave del clic
    await page.mouse.move(700, 400);
    await page.mouse.wheel(0, 3000);
    await expect(page.locator("#about")).toHaveAttribute(
      "data-active",
      "false",
    );
    await expect(
      page.locator('[data-panel="section"][data-active="true"]'),
    ).toHaveCount(1);
  });

  test("tras la 404 otra sección también sigue al scroll", async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, "el sidebar es de desktop");
    await page.goto("/es/nope");
    await page
      .locator("aside nav")
      .getByRole("link", { name: "Skills" })
      .click();
    await page.waitForTimeout(1000);
    await page.mouse.move(700, 400);
    await page.mouse.wheel(0, 3000);
    await expect(
      page.locator('[data-panel="section"][data-active="true"]'),
    ).toHaveCount(1);
    await expect(page.locator("#skills")).toHaveAttribute(
      "data-active",
      "false",
    );
  });
});
