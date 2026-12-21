import { expect, test } from "@playwright/test";

test.describe("tema", () => {
  test("alterna y se recuerda al recargar, sin parpadeo", async ({ page }) => {
    await page.goto("/es");
    const html = page.locator("html");
    const toggle = page.getByRole("button", { name: /cambiar tema/i }).first();

    await toggle.click();
    await expect(html).toHaveAttribute("data-theme", "light");

    await page.reload();
    await expect(html).toHaveAttribute("data-theme", "light");
    expect(await page.evaluate(() => localStorage.getItem("theme"))).toBe(
      "light",
    );
  });

  test("el fondo cambia con el tema", async ({ page }) => {
    await page.goto("/en");
    const bg = () =>
      page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    const dark = await bg();
    await page
      .getByRole("button", { name: /switch|cambiar/i })
      .first()
      .click();
    await expect.poll(bg).not.toBe(dark);
  });
});
