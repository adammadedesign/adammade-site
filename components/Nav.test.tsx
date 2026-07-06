import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect } from "vitest";
import Nav from "./Nav";

describe("Nav", () => {
  it("renders all primary navigation links", () => {
    render(<Nav />);
    const labels = ["Work", "About", "Services", "FAQ", "Testimonials", "Shop", "Say Hello"];
    for (const label of labels) {
      expect(screen.getByRole("link", { name: label })).toBeInTheDocument();
    }
  });

  it("toggles the mobile menu open and closed", async () => {
    const user = userEvent.setup();
    render(<Nav />);
    const toggle = screen.getByRole("button", { name: /menu/i });
    expect(screen.getByTestId("mobile-menu")).toHaveAttribute("data-open", "false");
    await user.click(toggle);
    expect(screen.getByTestId("mobile-menu")).toHaveAttribute("data-open", "true");
    await user.click(toggle);
    expect(screen.getByTestId("mobile-menu")).toHaveAttribute("data-open", "false");
  });
});
