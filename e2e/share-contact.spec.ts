import { expect, test } from "@playwright/test";

test.describe("contacto y compartir", () => {
  test.use({ permissions: ["clipboard-read", "clipboard-write"] });

  test("el botón de copiar mail copia la dirección", async ({
    page,
    browserName,
  }) => {
    test.skip(browserName !== "chromium", "permisos de portapapeles");
    await page.goto("/es");
    const contact = page.locator("#contact");
    await contact.getByRole("button", { name: /copiar:/i }).click();
    await expect(contact.getByRole("status")).toHaveText(/copiado/);
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toMatch(/^[^@\s]+@[^@\s]+\.[^@\s]+$/);
  });

  test("compartir abre la ventana, copia el link y se cierra con Esc", async ({
    page,
  }) => {
    await page.goto("/en");
    await page
      .locator("#contact")
      .getByRole("button", { name: /share/i })
      .click();

    const dialog = page.getByRole("dialog", { name: /share/i });
    await expect(dialog).toBeVisible();
    await expect(
      dialog.getByRole("link", { name: "LinkedIn" }),
    ).toHaveAttribute(
      "href",
      /linkedin\.com\/sharing\/share-offsite\/\?url=.*%2Fen/,
    );

    await dialog.getByRole("button", { name: /copy link/i }).click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(
      /\/en$/,
    );

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
  });

  test("el diálogo no se sale de la pantalla en mobile", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto("/es");
    await page
      .locator("#contact")
      .getByRole("button", { name: /compartir/i })
      .click();
    const box = await page.getByRole("dialog").boundingBox();
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(360);
  });
});
