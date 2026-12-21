import { describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import NotFound from "@/components/notFound/NotFound";
import { renderWithIntl } from "../../render";

vi.mock("next/navigation", () => ({ usePathname: () => "/es/no-existe" }));
vi.mock("@/i18n/navigation", () => ({
  Link: ({ href, children, ...rest }: React.ComponentProps<"a">) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

describe("<NotFound />", () => {
  it("muestra la ruta pedida y el error traducido", () => {
    renderWithIntl(<NotFound />);
    expect(screen.getByRole("alert")).toHaveTextContent(
      "cd: no existe el archivo o directorio: /es/no-existe",
    );
    expect(screen.getByRole("heading", { name: "404" })).toBeInTheDocument();
  });

  it("tiene un link para volver a la home", () => {
    renderWithIntl(<NotFound />, "en");
    expect(screen.getByRole("link", { name: /back to home/i })).toHaveAttribute(
      "href",
      "/",
    );
  });
});
