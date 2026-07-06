import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import Footer from "./Footer";

describe("Footer", () => {
  it("renders the CTA heading and social links", () => {
    render(<Footer />);
    expect(
      screen.getByText(/let's make something meaningful together/i)
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /instagram/i })).toHaveAttribute(
      "href",
      "https://www.instagram.com/adam_tetzlaff/"
    );
    expect(screen.getByRole("link", { name: /dribbble/i })).toHaveAttribute(
      "href",
      "https://dribbble.com/adammade"
    );
  });

  it("renders the current year in the copyright line", () => {
    render(<Footer />);
    const year = new Date().getFullYear().toString();
    expect(screen.getByText(new RegExp(year))).toBeInTheDocument();
  });
});
