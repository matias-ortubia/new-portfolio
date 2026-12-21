import { beforeEach, describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ThemeToggle from "@/components/controls/ThemeToggle";
import { renderWithIntl } from "../../render";

beforeEach(() => {
  delete document.documentElement.dataset.theme;
  window.localStorage.clear();
});

describe("<ThemeToggle />", () => {
  it("muestra el tema actual y lo cambia al hacer clic", async () => {
    renderWithIntl(<ThemeToggle />);
    const button = screen.getByRole("button", { name: /cambiar tema/i });
    expect(button).toHaveTextContent("oscuro");

    await userEvent.click(button);
    expect(document.documentElement.dataset.theme).toBe("light");
    expect(button).toHaveTextContent("claro");
  });

  it("está traducido", () => {
    renderWithIntl(<ThemeToggle />, "en");
    expect(screen.getByRole("button")).toHaveTextContent("theme: dark");
  });
});
