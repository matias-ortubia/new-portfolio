import { expect, test } from "@playwright/test";

test.describe("atajos de teclado", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/es");
    // Espera a que la página esté hidratada antes de usar el teclado.
    await expect(
      page.getByRole("button", { name: /cambiar tema/i }).first(),
    ).toBeEnabled();
    await page.waitForLoadState("networkidle");
  });

  test("1–6 saltan a cada sección", async ({ page }) => {
    await page.keyboard.press("5");
    await expect(page.locator("#projects")).toBeInViewport();
    await page.keyboard.press("2");
    await expect(page.locator("#about")).toBeInViewport();
  });

  test("t cambia el tema y l rota el idioma", async ({ page }) => {
    await page.keyboard.press("t");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");

    await page.keyboard.press("l");
    await expect(page).toHaveURL(/\/en$/);
  });

  test("? abre la ayuda y Esc la cierra", async ({ page }) => {
    await page.keyboard.press("?");
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
  });

  test("los atajos no se disparan al escribir en un campo", async ({
    page,
  }) => {
    await page.evaluate(() => {
      const input = document.createElement("input");
      input.id = "probe";
      document.body.append(input);
    });
    await page.locator("#probe").focus();
    await page.keyboard.type("t");
    await expect(page.locator("html")).not.toHaveAttribute(
      "data-theme",
      "light",
    );
  });
});
