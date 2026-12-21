import { expect, test } from "@playwright/test";

test.describe("sidebar (desktop)", () => {
  test("queda fijo mientras se scrollea", async ({ page }) => {
    await page.goto("/es");
    const nav = page.locator("aside nav");
    const before = await nav.boundingBox();
    await page.evaluate(() => window.scrollTo(0, 1500));
    const after = await nav.boundingBox();
    expect(after?.y).toBeCloseTo(before!.y, 0);
  });
});
