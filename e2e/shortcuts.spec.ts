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

  test("j y k recorren las secciones en orden, sin saltear ninguna", async ({
    page,
  }) => {
    test.setTimeout(120_000); // una espera de scroll por cada parada
    const current = () =>
      page.evaluate(
        () =>
          document
            .querySelector('aside nav [aria-current="location"]')
            ?.getAttribute("href") ?? null,
      );
    const sections = await page.evaluate(() =>
      [...document.querySelectorAll("aside nav a")].map((a) =>
        a.getAttribute("href"),
      ),
    );

    // Marca qué ítems de Experiencia y Proyectos pasaron por la pantalla.
    await page.evaluate(() => {
      const w = window as unknown as { seen: Set<Element> };
      w.seen = new Set();
      const mark = () =>
        document
          .querySelectorAll(
            '#experience article, #projects [data-interactive="true"]',
          )
          .forEach((el) => {
            const r = el.getBoundingClientRect();
            if (r.top < innerHeight * 0.6 && r.bottom > innerHeight * 0.1)
              w.seen.add(el);
          });
      addEventListener("scroll", mark, { passive: true });
      mark();
    });

    const visited: (string | null)[] = [await current()];
    for (let i = 0; i < 40; i++) {
      const before = await page.evaluate(() => Math.round(scrollY));
      await page.keyboard.press("j");
      await page.waitForTimeout(600);
      const after = await page.evaluate(() => Math.round(scrollY));
      const section = await current();
      if (section !== visited.at(-1)) visited.push(section);
      // Dos tarjetas en la misma fila no cambian el scroll: solo se termina
      // cuando ya se está en la última sección y no hay más a dónde ir.
      if (section === sections.at(-1)) {
        if (after === before) break;
      }
    }

    // Pasó por todas las secciones, en el mismo orden que el menú.
    expect(visited).toEqual(sections);

    // Y no salteó ninguna tarjeta ni experiencia.
    const total = await page
      .locator('#experience article, #projects [data-interactive="true"]')
      .count();
    const seen = await page.evaluate(
      () => (window as unknown as { seen: Set<Element> }).seen.size,
    );
    expect(seen).toBe(total);

    // k vuelve para atrás hasta el inicio (como mucho una vez por parada).
    for (let i = 0; i < 40; i++) {
      await page.keyboard.press("k");
      await page.waitForTimeout(600);
      if ((await page.evaluate(() => Math.round(scrollY))) <= 16) break;
    }
    expect(await page.evaluate(() => Math.round(scrollY))).toBeLessThanOrEqual(
      16,
    );
  });

  test("j y k aparecen en la ayuda de atajos", async ({ page }) => {
    await page.keyboard.press("?");
    const help = page.getByRole("dialog");
    await expect(help.locator("kbd", { hasText: /^j$/ })).toBeVisible();
    await expect(help.locator("kbd", { hasText: /^k$/ })).toBeVisible();
  });

  test("j sobre una tarjeta con enlaces prende su borde", async ({ page }) => {
    const cards = page.locator('#projects [data-interactive="true"]');
    test.skip((await cards.count()) < 2, "hace falta más de un proyecto");

    // Avanza hasta llegar a una tarjeta que no sea la primera.
    let lit: string | null = null;
    for (let i = 0; i < 40 && !lit; i++) {
      await page.keyboard.press("j");
      await page.waitForTimeout(600);
      lit = await page.evaluate(
        () =>
          document.activeElement
            ?.closest('[data-interactive="true"]')
            ?.querySelector("h3")?.textContent ?? null,
      );
    }
    test.skip(!lit, "ninguna tarjeta tiene un enlace para enfocar");

    // Al usar la rueda del mouse, el borde se suelta.
    await page.mouse.move(700, 400);
    await page.mouse.wheel(0, 50);
    await expect
      .poll(() =>
        page.evaluate(() =>
          document.activeElement?.closest('[data-interactive="true"]') ? 1 : 0,
        ),
      )
      .toBe(0);
  });
});
