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

// La línea de comandos es una barra fija abajo (no un <dialog>).
const commands = (page: Page) =>
  page.getByRole("region", { name: /línea de comandos|command line/i });

async function openCommands(page: Page) {
  await page.keyboard.press(":");
  await expect(commands(page)).toBeVisible();
  await expect(commands(page).getByRole("combobox")).toBeFocused();
}

async function run(page: Page, command: string) {
  await openCommands(page);
  await page.keyboard.type(command);
  await page.keyboard.press("Enter");
  // Las órdenes que no cierran la línea (por ejemplo "email") esperan aparte.
}

test.describe("línea de comandos", () => {
  test.beforeEach(async ({ page, isMobile }) => {
    test.skip(isMobile, "se prueba con teclado: el botón se cubre abajo");
    await ready(page);
  });

  test('se abre con ":" y con Ctrl+K, y se cierra con Esc', async ({
    page,
  }) => {
    await openCommands(page);
    await page.keyboard.press("Escape");
    await expect(commands(page)).toBeHidden();

    await page.keyboard.press("Control+k");
    await expect(commands(page)).toBeVisible();
    await page.keyboard.press("Control+k"); // alterna
    await expect(commands(page)).toBeHidden();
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
    await expect(commands(page)).toBeHidden();
  });

  test("filtra mientras se escribe y avisa si nada coincide", async ({
    page,
  }) => {
    await openCommands(page);
    await page.keyboard.type("colo gruv");
    await page.keyboard.press("ArrowDown"); // las sugerencias se abren con ↓
    const options = commands(page).getByRole("option");
    await expect(options).toHaveCount(3);
    await expect(options.first()).toContainText("colorscheme gruvbox");

    await page.keyboard.type("zzz");
    await expect(options).toHaveCount(0);
    await expect(commands(page)).toContainText(/ningún comando/i);
  });

  test("Tab completa el comando resaltado", async ({ page }) => {
    await openCommands(page);
    await page.keyboard.type("colo nor");
    await page.keyboard.press("Tab");
    await expect(commands(page).getByRole("combobox")).toHaveValue(
      "colorscheme nord",
    );
  });

  test("cambia el esquema, lo recuerda al recargar y al cambiar de idioma", async ({
    page,
  }) => {
    await run(page, "colorscheme gruvbox light");
    await expect(commands(page)).toBeHidden();
    expect(await attrs(page)).toEqual({ scheme: "gruvbox", theme: "light" });

    await page.reload();
    expect(await attrs(page)).toEqual({ scheme: "gruvbox", theme: "light" });

    // Cambiar de idioma remonta el layout: el esquema tiene que sobrevivir.
    await page.getByRole("button", { name: "en", exact: true }).first().click();
    await expect(page).toHaveURL(/\/en$/);
    expect(await attrs(page)).toEqual({ scheme: "gruvbox", theme: "light" });
  });

  test("Enter elige la fila resaltada de la lista aunque no se haya escrito nada", async ({
    page,
  }) => {
    await ready(page);
    await openCommands(page);
    const input = commands(page).getByRole("combobox");
    await page.keyboard.press("ArrowDown"); // abre la lista: "help" resaltado
    // El texto gris de la fila elegida no se pisa con el placeholder.
    await expect(input).toHaveAttribute("placeholder", "");
    await page.keyboard.press("ArrowDown"); // goto <section>
    await page.keyboard.press("ArrowDown"); // project <name>
    await page.keyboard.press("ArrowDown"); // lang <code>
    await page.keyboard.press("Enter");
    // Una fila que pide argumento se completa en el campo para seguir escribiendo.
    await expect(input).toHaveValue(/^lang /);

    await page.keyboard.press("Control+a");
    await page.keyboard.press("Backspace");
    await page.keyboard.press("Enter"); // la lista sigue abierta: "help" se ejecuta
    await expect(commands(page)).toContainText("Teclas");
  });

  test("acepta el alias groovebox", async ({ page }) => {
    await run(page, "colorscheme groovebox");
    expect((await attrs(page)).scheme).toBe("gruvbox");
  });

  test("previsualiza al navegar y deshace al cerrar con Esc", async ({
    page,
  }) => {
    await openCommands(page);
    await page.keyboard.type("colorscheme nord");
    await expect.poll(async () => (await attrs(page)).scheme).toBe("nord");

    await page.keyboard.press("Escape");
    expect(await attrs(page)).toEqual({ scheme: null, theme: "dark" });
    expect(
      await page.evaluate(() => localStorage.getItem("scheme")),
    ).toBeNull();
  });

  test("volver al esquema por defecto limpia data-scheme", async ({ page }) => {
    await run(page, "colorscheme nord");
    await run(page, "colorscheme catppuccin");
    expect((await attrs(page)).scheme).toBeNull();
  });

  test("un esquema solo oscuro, en modo claro, usa el claro por defecto", async ({
    page,
  }) => {
    const toggle = page.getByRole("button", { name: /^tema: /i }).first();
    await run(page, "colorscheme monokai");
    expect(await attrs(page)).toEqual({ scheme: "monokai", theme: "dark" });
    await expect(toggle).toBeEnabled();

    // El botón (y el atajo "t") pasan al claro normal de la página.
    await toggle.click();
    expect(await attrs(page)).toEqual({ scheme: null, theme: "light" });

    // Y al volver al oscuro se recupera Monokai.
    await page.keyboard.press("t");
    expect(await attrs(page)).toEqual({ scheme: "monokai", theme: "dark" });

    await run(page, "theme light");
    expect(await attrs(page)).toEqual({ scheme: null, theme: "light" });
    // Sobrevive a recargar.
    await page.reload();
    expect(await attrs(page)).toEqual({ scheme: null, theme: "light" });
  });

  test("elegir un esquema solo oscuro estando en claro pasa a oscuro", async ({
    page,
  }) => {
    await run(page, "colorscheme github light");
    expect(await attrs(page)).toEqual({ scheme: "github", theme: "light" });

    await run(page, "colorscheme monokai");
    expect(await attrs(page)).toEqual({ scheme: "monokai", theme: "dark" });
    await expect(
      page.getByRole("button", { name: /^tema: /i }).first(),
    ).toContainText("oscuro");

    // Otro esquema con claro propio ya no vuelve solo al claro.
    await run(page, "colorscheme github");
    expect(await attrs(page)).toEqual({ scheme: "github", theme: "dark" });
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
    await expect(commands(page).getByRole("status")).toContainText(/copiado/i);
    await expect(commands(page)).toBeHidden(); // se cierra solo
    expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(
      /@/,
    );

    await run(page, "quit");
    await expect(commands(page)).toBeHidden();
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
    await expect(commands(page)).toBeHidden();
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
    await openCommands(page);
    await page.keyboard.type("project ");
    await page.keyboard.press("ArrowDown");
    // ("goto projects" también coincide: se cuentan solo los "project x").
    const options = commands(page)
      .getByRole("option")
      .filter({ hasText: /^project / });
    await expect(options).toHaveCount(slugs.length);
  });

  test("↑ recupera los comandos anteriores, como una terminal", async ({
    page,
  }) => {
    const input = () => commands(page).getByRole("combobox");

    // Sin historial, ↑ no hace nada especial.
    await openCommands(page);
    await page.keyboard.press("ArrowUp");
    await expect(input()).toHaveValue("");
    await page.keyboard.press("Escape");

    await run(page, "theme light");
    await run(page, "colorscheme nord");

    await openCommands(page);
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
    await openCommands(page);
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
    await openCommands(page);
    await page.keyboard.type("t"); // se escribe en el campo, no cambia el tema
    await expect(commands(page).getByRole("combobox")).toHaveValue("t");
    await page.keyboard.press("Escape");
    expect((await attrs(page)).theme).toBe("dark");
  });

  test("el texto gris sugiere el comando y Tab lo acepta (también los esquemas que no se listan)", async ({
    page,
  }) => {
    await openCommands(page);
    await page.keyboard.type("colorscheme mo");
    // La sugerencia se dibuja detrás de lo escrito: "colorscheme mo" + "nokai".
    await expect(commands(page)).toContainText("colorscheme monokai");
    await expect(commands(page).getByRole("option")).toHaveCount(0);

    await page.keyboard.press("Tab");
    await expect(commands(page).getByRole("combobox")).toHaveValue(
      "colorscheme monokai",
    );
  });

  test("con solo ':' no hay lista; ↓ abre un resumen sin listar todos los esquemas", async ({
    page,
  }) => {
    await openCommands(page);
    await expect(commands(page).getByRole("option")).toHaveCount(0);

    await page.keyboard.press("ArrowDown");
    const options = commands(page).getByRole("option");
    await expect(options.first()).toContainText("help");
    await expect(options.filter({ hasText: "colorscheme <name>" })).toHaveCount(
      1,
    );
    await expect(
      options.filter({ hasText: "colorscheme monokai" }),
    ).toHaveCount(0);
    expect(await options.count()).toBeLessThan(16);
  });

  test("Esc primero cierra la lista y recién después la línea", async ({
    page,
  }) => {
    await openCommands(page);
    await page.keyboard.press("ArrowDown");
    await expect(commands(page).getByRole("listbox")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(commands(page).getByRole("listbox")).toBeHidden();
    await expect(commands(page)).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(commands(page)).toBeHidden();
  });

  test("help explica el uso y muestra los comandos", async ({ page }) => {
    await run(page, "help");
    await expect(commands(page)).toBeVisible(); // no se cierra
    await expect(commands(page)).toContainText("Teclas");
    await expect(commands(page)).toContainText("goto <section>");
    await expect(commands(page)).toContainText("colorscheme <name>");
    await expect(commands(page)).toContainText("colorscheme list");

    await page.keyboard.press("Escape"); // oculta la ayuda
    await expect(commands(page)).toBeVisible();
    await expect(commands(page)).not.toContainText("Teclas");
  });

  test("con la ayuda a la vista, las flechas la recorren (no abren las sugerencias)", async ({
    page,
  }) => {
    await run(page, "help");
    const panel = commands(page).locator("div[class*=output]").first();
    await expect(panel).toBeVisible();
    // Con la ayuda a la vista el campo no muestra el placeholder.
    await expect(commands(page).getByRole("combobox")).toHaveAttribute(
      "placeholder",
      "",
    );
    const scrollable = await panel.evaluate(
      (el) => el.scrollHeight > el.clientHeight,
    );
    test.skip(!scrollable, "la ayuda entra entera en esta pantalla");

    await page.keyboard.press("ArrowDown");
    await expect
      .poll(() => panel.evaluate((el) => el.scrollTop))
      .toBeGreaterThan(0);
    await expect(commands(page).getByRole("listbox")).toHaveCount(0);
    await expect(commands(page)).toContainText("Teclas"); // la ayuda sigue ahí

    await page.keyboard.press("ArrowUp");
    await expect.poll(() => panel.evaluate((el) => el.scrollTop)).toBe(0);
  });

  test("colorscheme list y colorschemes listan los esquemas; un clic aplica uno", async ({
    page,
  }) => {
    await run(page, "colorscheme list");
    await expect(commands(page)).toContainText("monokai");
    await expect(commands(page)).toContainText("tokyonight");

    await page.keyboard.type("colorschemes");
    await page.keyboard.press("Enter");
    await expect(commands(page)).toContainText("dracula");

    await commands(page)
      .getByRole("button", { name: /dracula/ })
      .click();
    await expect(commands(page)).toBeHidden();
    expect((await attrs(page)).scheme).toBe("dracula");
  });

  test("Enter sobre un grupo lo completa en vez de ejecutarlo", async ({
    page,
  }) => {
    await run(page, "goto");
    await expect(commands(page)).toBeVisible();
    await expect(commands(page).getByRole("combobox")).toHaveValue("goto ");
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

test.describe("botón de la línea de comandos", () => {
  // En el celular no hay botón: se abre tocando el prompt del final de la página.
  const cursor = (page: Page) =>
    page.getByRole("button", {
      name: /abrir la línea de comandos|open the command line/i,
    });

  test('abre la línea (en desktop con ":", en el celular tocando el prompt)', async ({
    page,
    isMobile,
  }) => {
    await ready(page);
    if (isMobile) {
      await cursor(page).click();
      await expect(commands(page)).toBeVisible();
    } else {
      await openCommands(page);
      // En desktop el prompt del final no se muestra.
      await expect(cursor(page)).toBeHidden();
    }

    await page.keyboard.type("colorscheme dra");
    await page.keyboard.press("ArrowDown");
    await commands(page)
      .getByRole("option")
      .filter({ hasText: "colorscheme dracula" })
      .first()
      .click();
    expect((await attrs(page)).scheme).toBe("dracula");
  });

  test("en el celular no hay botón visible en la barra de arriba", async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, "solo celular");
    await ready(page);
    await expect(
      page
        .getByRole("banner")
        .getByRole("button", { name: /línea de comandos|command line/i }),
    ).toHaveCount(0);
  });

  test("en el celular la línea tapa por completo la barra de pestañas", async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, "solo celular");
    await ready(page);
    const tabs = page.locator("nav[class*=bottomBar]");
    await expect(tabs).toBeVisible();

    await cursor(page).click();
    const viewport = page.viewportSize()!;
    // (espera a que termine la animación de entrada)
    await expect
      .poll(async () => {
        const box = (await commands(page).boundingBox())!;
        return (
          box.x >= 0 &&
          box.x + box.width <= viewport.width &&
          box.y + box.height <= viewport.height
        );
      })
      .toBe(true);
    // La barra de pestañas no asoma por arriba de la línea de comandos.
    await expect
      .poll(async () => {
        const bar = (await commands(page).boundingBox())!;
        const nav = (await tabs.boundingBox())!;
        return bar.y <= nav.y;
      })
      .toBe(true);

    await commands(page)
      .getByRole("button", { name: /cerrar|close/i })
      .click();
    await expect(commands(page)).toBeHidden();
  });

  test("en el celular hay botones para completar y ver las sugerencias", async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, "solo celular");
    await ready(page);
    await cursor(page).click();
    await page.keyboard.type("colorscheme mo");

    await commands(page)
      .getByRole("button", { name: /completar|complete/i })
      .click();
    await expect(commands(page).getByRole("combobox")).toHaveValue(
      "colorscheme monokai",
    );

    await commands(page)
      .getByRole("button", { name: /sugerencias|suggestions/i })
      .click();
    await expect(commands(page).getByRole("listbox")).toBeVisible();
  });

  test("el texto gris acompaña al campo cuando lo escrito no entra", async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, "solo celular");
    await ready(page);
    await cursor(page).click();
    await page.keyboard.type(
      "colorscheme catppuccin light colorscheme catppuccin da",
    );

    const { scrollLeft, shift } = await page.evaluate(() => {
      const input = document.querySelector<HTMLInputElement>(
        'section input[role="combobox"]',
      )!;
      const ghost =
        input.parentElement!.querySelector<HTMLElement>("span > span")!;
      const match = /translateX\((-?[\d.]+)px\)/.exec(ghost.style.transform);
      return {
        scrollLeft: input.scrollLeft,
        shift: match ? -Number(match[1]) : 0,
      };
    });
    expect(scrollLeft).toBeGreaterThan(0); // el campo se desplazó
    expect(shift).toBeCloseTo(scrollLeft, 0); // y el texto gris con él
  });
});
