import { afterEach, describe, expect, it, vi } from "vitest";
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ShareButton from "@/components/controls/shareButton/ShareButton";
import { renderWithIntl } from "../../render";

afterEach(() => {
  vi.restoreAllMocks();
  Object.assign(navigator, { share: undefined });
});

async function openDialog() {
  const user = userEvent.setup();
  renderWithIntl(<ShareButton />);
  await user.click(screen.getByRole("button", { name: /compartir/i }));
  return { user, dialog: document.querySelector("dialog")! };
}

describe("<ShareButton />", () => {
  it("abre la ventana con la URL actual sin el hash", async () => {
    window.history.pushState({}, "", "/es#projects");
    const { dialog } = await openDialog();

    expect(dialog).toHaveAttribute("open");
    expect(dialog).toHaveTextContent(`${window.location.host}/es`);
    expect(dialog).not.toHaveTextContent("#projects");
  });

  it("arma los links de cada red con la URL codificada", async () => {
    window.history.pushState({}, "", "/en");
    const { dialog } = await openDialog();
    const url = encodeURIComponent(`${window.location.origin}/en`);
    const link = (name: string) =>
      within(dialog).getByRole("link", { name }) as HTMLAnchorElement;

    expect(link("LinkedIn").href).toContain(
      `linkedin.com/sharing/share-offsite/?url=${url}`,
    );
    expect(link("Telegram").href).toContain(`t.me/share/url?url=${url}`);
    expect(link("Facebook").href).toContain(`u=${url}`);
    expect(link("WhatsApp").href).toContain("wa.me/?text=");
    // Los links externos no filtran el opener.
    expect(link("LinkedIn")).toHaveAttribute("rel", "noopener noreferrer");
    expect(link("LinkedIn")).toHaveAttribute("target", "_blank");
  });

  it("copia el link y muestra la confirmación", async () => {
    window.history.pushState({}, "", "/es");
    const { user, dialog } = await openDialog();
    const writeText = vi.spyOn(navigator.clipboard, "writeText");

    await user.click(
      within(dialog).getByRole("button", { name: /copiar link/i }),
    );

    expect(writeText).toHaveBeenCalledWith(`${window.location.origin}/es`);
    expect(
      await within(dialog).findByRole("button", { name: /copiado/i }),
    ).toBeInTheDocument();
  });

  it("solo ofrece el menú del sistema si el navegador lo soporta", async () => {
    const first = await openDialog();
    expect(
      within(first.dialog).queryByRole("button", { name: /más opciones/i }),
    ).toBeNull();
  });

  it("usa navigator.share cuando existe", async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { share });
    const { user, dialog } = await openDialog();

    await user.click(
      within(dialog).getByRole("button", { name: /más opciones/i }),
    );
    expect(share).toHaveBeenCalledOnce();
  });

  it("se cierra con el botón [x]", async () => {
    const { user, dialog } = await openDialog();
    await user.click(within(dialog).getByRole("button", { name: /cerrar/i }));
    expect(dialog).not.toHaveAttribute("open");
  });
});
