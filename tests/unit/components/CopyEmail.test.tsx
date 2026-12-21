import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ComponentType } from "react";

// Busca CopyEmail en cualquier carpeta de components, así el test no depende
// de dónde lo tengas (sections/, sections/copyEmail/, controls/...).
const found = import.meta.glob<{ default: ComponentType<CopyEmailProps> }>(
  "/src/components/**/CopyEmail.tsx",
  { eager: true },
);
const CopyEmail = Object.values(found)[0].default;

type CopyEmailProps = {
  address: string;
  labels: { copy: string; copied: string };
  floating?: boolean;
};

afterEach(() => vi.restoreAllMocks());

describe("<CopyEmail />", () => {
  it("copia la dirección y avisa con un mensaje accesible", async () => {
    const user = userEvent.setup();
    const writeText = vi.spyOn(navigator.clipboard, "writeText");
    render(
      <CopyEmail
        address="hola@ejemplo.com"
        labels={{ copy: "copiar", copied: "copiado" }}
      />,
    );

    await user.click(
      screen.getByRole("button", { name: "copiar: hola@ejemplo.com" }),
    );

    expect(writeText).toHaveBeenCalledWith("hola@ejemplo.com");
    expect(await screen.findByRole("status")).toHaveTextContent("copiado");
  });
});
