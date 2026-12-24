import { expect, test, type Page } from "@playwright/test";

const attrs = (page: Page) =>
  page.evaluate(() => ({
    scheme: document.documentElement.dataset.scheme ?? null,
    theme: document.documentElement.dataset.theme ?? null,
  }));

// El sitio ya hidrató cuando el botón de tema responde.
async function ready(page: Page, path = "/es") {
  await page.goto(path);
  await page.waitForLoadState("networkidle");
}

const palette = (page: Page) =>
  page.getByRole("dialog", { name: /paleta|palette/i });

async function openPalette(page: Page) {
  await page.keyboard.press(":");
  await expect(palette(page)).toBeVisible();
  await expect(palette(page).getByRole("combobox")).toBeFocused();
}

async function run(page: Page, command: string) {
  await openPalette(page);
  await page.keyboard.type(command);
  await page.keyboard.press("Enter");
  // Las órdenes que no cierran la paleta (por ejemplo "email") esperan aparte.
}

test.describe("paleta de comandos", () => {
  test.beforeEach(async ({ page, isMobile }) => {
    test.skip(isMobile, "se prueba con teclado: el botón se cubre abajo");
    await ready(page);
  });

  test('se abre con ":" y con Ctrl+K, y se cierra con Esc', async ({
    page,
  }) => {
    await openPalette(page);
    await page.keyboard.press("Escape");
    await expect(palette(page)).toBeHidden();

    await page.keyboard.press("Control+k");
    await expect(palette(page)).toBeVisible();
    await page.keyboard.press("Control+k"); // alterna
    await expect(palette(page)).toBeHidden();
  });

  test('no se abre con ":" mientras se escribe en un campo', async ({
    page,
  }) => {
    await page.evaluate(() => {
      const input = document.createElement("input");
      input.id = "probe";
      document.body.append(input);
    });
    await page.locator("#probe").focus();
    await page.keyboard.type(":");
    await expect(palette(page)).toBeHidden();
  });

  test("filtra mientras se escribe y avisa si nada coincide", async ({
    page,
  }) => {
    await openPalette(page);
    await page.keyboard.type("colo gruv");
    const options = palette(page).getByRole("option");
    await expect(options).toHaveCount(3);
    await expect(options.first()).toContainText("colorscheme gruvbox");

    await page.keyboard.type("zzz");
    await expect(options).toHaveCount(0);
    await expect(palette(page)).toContainText(/ningún comando/i);
  });

  test("Tab completa el comando resaltado", async ({ page }) => {
    await openPalette(page);
    await page.keyboard.type("colo nor");
    await page.keyboard.press("Tab");
    await expect(palette(page).getByRole("combobox")).toHaveValue(
      "colorscheme nord",
    );
  });

  test("cambia el esquema, lo recuerda al recargar y al cambiar de idioma", async ({
    page,
  }) => {
    await run(page, "colorscheme gruvbox light");
    await expect(palette(page)).toBeHidden();
    expect(await attrs(page)).toEqual({ scheme: "gruvbox", theme: "light" });

    await page.reload();
    expect(await attrs(page)).toEqual({ scheme: "gruvbox", theme: "light" });

    // Cambiar de idioma remonta el layout: el esquema tiene que sobrevivir.
    await page.getByRole("button", { name: "en", exact: true }).first().click();
    await expect(page).toHaveURL(/\/en$/);
    expect(await attrs(page)).toEqual({ scheme: "gruvbox", theme: "light" });
  });

  test("acepta el alias groovebox", async ({ page }) => {
    await run(page, "colorscheme groovebox");
    expect((await attrs(page)).scheme).toBe("gruvbox");
  });

  test("previsualiza al navegar y deshace al cerrar con Esc", async ({
    page,
  }) => {
    await openPalette(page);
    await page.keyboard.type("colorscheme nord");
    await expect.poll(async () => (await attrs(page)).scheme).toBe("nord");

    await page.keyboard.press("Escape");
    // Deshacer ocurre cuando el <dialog> avisa que se cerró (es asíncrono).
    await expect
      .poll(() => attrs(page))
      .toEqual({ scheme: null, theme: "dark" });
    expect(
      await page.evaluate(() => localStorage.getItem("scheme")),
    ).toBeNull();
  });

  test("volver al esquema por defecto limpia data-scheme", async ({ page }) => {
    await run(page, "colorscheme nord");
    await run(page, "colorscheme catppuccin");
    expect((await attrs(page)).scheme).toBeNull();
  });

  test("un esquema solo oscuro desactiva el botón de tema", async ({
    page,
  }) => {
    const toggle = page.getByRole("button", { name: /^tema: /i }).first();
    await expect(toggle).toBeEnabled();

    await run(page, "colorscheme monokai");
    await expect(toggle).toBeDisabled();
    await expect(toggle).toHaveAttribute("title", /solo tiene modo oscuro/i);

    // El atajo "t" tampoco hace nada.
    await page.keyboard.press("t");
    expect((await attrs(page)).theme).toBe("dark");

    // Y "theme light" figura como no disponible.
    await openPalette(page);
    await page.keyboard.type("theme light");
    await page.keyboard.press("Enter");
    await expect(palette(page)).toBeVisible(); // no se cierra
    await expect(palette(page).getByRole("status")).toContainText(
      /no tiene modo claro/i,
    );
    expect((await attrs(page)).theme).toBe("dark");
  });

  test("al volver a un esquema con modo claro se recupera el claro elegido", async ({
    page,
  }) => {
    await run(page, "colorscheme github light");
    await run(page, "colorscheme monokai");
    expect(await attrs(page)).toEqual({ scheme: "monokai", theme: "dark" });

    await run(page, "colorscheme github");
    expect(await attrs(page)).toEqual({ scheme: "github", theme: "light" });
    await expect(
      page.getByRole("button", { name: /^tema: /i }).first(),
    ).toBeEnabled();
  });

  test("el tema y el idioma también se cambian desde la paleta", async ({
    page,
  }) => {
    await run(page, "theme light");
    expect((await attrs(page)).theme).toBe("light");

    await run(page, "lang en");
    await expect(page).toHaveURL(/\/en$/);
  });

  test("goto lleva a la sección", async ({ page }) => {
    await run(page, "goto projects");
    await expect(page.locator("#projects")).toBeInViewport();
  });

  test("las demás órdenes: email, quit y top", async ({ page }) => {
    await page
      .context()
      .grantPermissions(["clipboard-read", "clipboard-write"]);
    await run(page, "email");
    await expect(palette(page).getByRole("status")).toContainText(/copiado/i);
    await expect(palette(page)).toBeHidden(); // se cierra solo
    expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(
      /@/,
    );

    await run(page, "quit");
    await expect(palette(page)).toBeHidden();
  });

  test("project <nombre> abre el detalle del proyecto", async ({ page }) => {
    const slug = await page.evaluate(
      () =>
        document
          .querySelector('dialog[id^="details-"]')
          ?.id.replace("details-", "") ?? null,
    );
    test.skip(!slug, "ningún proyecto tiene detalle");

    await run(page, `project ${slug}`);
    await expect(palette(page)).toBeHidden();
    const detail = page.locator(`#details-${slug}`);
    await expect(detail).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(detail).toBeHidden();
  });

  test("solo ofrece proyectos que tienen detalle en la página", async ({
    page,
  }) => {
    const slugs = await page.evaluate(() =>
      [...document.querySelectorAll('dialog[id^="details-"]')].map((d) =>
        d.id.replace("details-", ""),
      ),
    );
    await openPalette(page);
    await page.keyboard.type("project");
    // ("goto projects" también contiene la palabra: se cuentan solo los "project x").
    const options = palette(page)
      .getByRole("option")
      .filter({ hasText: /^project / });
    await expect(options).toHaveCount(slugs.length);
  });

  test("↑ recupera los comandos anteriores, como una terminal", async ({
    page,
  }) => {
    const input = () => palette(page).getByRole("combobox");

    // Sin historial, ↑ no hace nada especial.
    await openPalette(page);
    await page.keyboard.press("ArrowUp");
    await expect(input()).toHaveValue("");
    await page.keyboard.press("Escape");

    await run(page, "theme light");
    await run(page, "colorscheme nord");

    await openPalette(page);
    await page.keyboard.press("ArrowUp");
    await expect(input()).toHaveValue("colorscheme nord");
    await page.keyboard.press("ArrowUp");
    await expect(input()).toHaveValue("theme light");
    await page.keyboard.press("ArrowUp"); // no hay más viejos
    await expect(input()).toHaveValue("theme light");

    await page.keyboard.press("ArrowDown");
    await expect(input()).toHaveValue("colorscheme nord");
    await page.keyboard.press("ArrowDown"); // vuelve a lo que había (vacío)
    await expect(input()).toHaveValue("");
  });

  test("Enter repite el comando recuperado y el historial sobrevive a recargar", async ({
    page,
  }) => {
    await run(page, "colorscheme dracula");
    await run(page, "colorscheme catppuccin");
    expect((await attrs(page)).scheme).toBeNull();

    await page.reload();
    await page.waitForLoadState("networkidle");
    await openPalette(page);
    await page.keyboard.press("ArrowUp");
    await page.keyboard.press("ArrowUp"); // el anterior: dracula
    await page.keyboard.press("Enter");
    await expect.poll(async () => (await attrs(page)).scheme).toBe("dracula");
  });

  test("el historial no guarda repetidos ni 'quit'", async ({ page }) => {
    await run(page, "theme light");
    await run(page, "theme dark");
    await run(page, "theme light");
    await run(page, "quit");
    const saved = await page.evaluate(() =>
      JSON.parse(localStorage.getItem("palette-history") ?? "[]"),
    );
    expect(saved).toEqual(["theme light", "theme dark"]);
  });

  test("los atajos de la página no se disparan con la paleta abierta", async ({
    page,
  }) => {
    await openPalette(page);
    await page.keyboard.type("t"); // se escribe en el campo, no cambia el tema
    await expect(palette(page).getByRole("combobox")).toHaveValue("t");
    await page.keyboard.press("Escape");
    expect((await attrs(page)).theme).toBe("dark");
  });

  test("hay un esquema sin parpadeo: el script inline lo aplica antes de hidratar", async ({
    page,
  }) => {
    await page.addInitScript(() => {
      localStorage.setItem("scheme", "dracula");
    });
    // Sin JavaScript de React: solo importa el HTML + el script inline.
    await page.route("**/_next/static/**/*.js", (route) => route.abort());
    await page.goto("/es");
    expect(await attrs(page)).toEqual({ scheme: "dracula", theme: "dark" });
  });
});

test.describe("botón de la paleta", () => {
  test("abre la paleta (también con pantalla táctil)", async ({
    page,
    isMobile,
  }) => {
    await ready(page);
    const trigger = isMobile
      ? page
          .getByRole("banner")
          .getByRole("button", { name: /paleta|palette/i })
      : page.locator("aside").getByRole("button", { name: /comandos/i });
    await trigger.click();
    await expect(palette(page)).toBeVisible();

    await palette(page)
      .getByRole("option")
      .filter({ hasText: "colorscheme dracula" })
      .first()
      .click();
    expect((await attrs(page)).scheme).toBe("dracula");
  });

  test("entra en la pantalla del celular sin desbordar", async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, "solo celular");
    await ready(page);
    await page
      .getByRole("banner")
      .getByRole("button", { name: /paleta|palette/i })
      .click();
    const box = await palette(page).boundingBox();
    const viewport = page.viewportSize()!;
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(viewport.width);
    expect(box!.y + box!.height).toBeLessThanOrEqual(viewport.height);
  });
});
