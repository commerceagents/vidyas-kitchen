import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { CenterSpinner, EmptyState } from "./EmptyState";

describe("EmptyState", () => {
  it("shows the icon, the line of copy and an optional action", () => {
    render(
      <EmptyState
        icon={<span data-testid="icon" />}
        text="Your cart is empty"
        action={<button>Browse menu</button>}
      />,
    );
    expect(screen.getByTestId("icon")).toBeInTheDocument();
    expect(screen.getByText("Your cart is empty")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Browse menu" })).toBeInTheDocument();
  });
});

describe("CenterSpinner", () => {
  it("is announced to screen readers with a custom label", () => {
    render(<CenterSpinner label="Loading orders" />);
    expect(screen.getByRole("status", { name: "Loading orders" })).toBeInTheDocument();
  });
});
