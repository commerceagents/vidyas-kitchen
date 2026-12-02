import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ConfirmDialog } from "./ConfirmDialog";

const setup = (over: Partial<Parameters<typeof ConfirmDialog>[0]> = {}) => {
  const onDismiss = vi.fn();
  const onConfirm = vi.fn();
  render(
    <ConfirmDialog
      open
      title="Log out?"
      body="You will need your phone number again."
      dismissLabel="Stay"
      confirmLabel="Log out"
      onDismiss={onDismiss}
      onConfirm={onConfirm}
      {...over}
    />,
  );
  return { onDismiss, onConfirm };
};

describe("ConfirmDialog", () => {
  it("shows an accessible dialog named by its title", () => {
    setup();
    expect(screen.getByRole("dialog", { name: "Log out?" })).toBeInTheDocument();
  });

  it("renders nothing when closed", () => {
    setup({ open: false });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("calls the right handler for each button", async () => {
    const { onDismiss, onConfirm } = setup();
    await userEvent.click(screen.getByRole("button", { name: "Stay" }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
    await userEvent.click(screen.getByRole("button", { name: "Log out" }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it("dismisses on Escape", async () => {
    const { onDismiss } = setup();
    await userEvent.keyboard("{Escape}");
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it("ignores Escape and disables both buttons while busy", async () => {
    const { onDismiss } = setup({ busy: true });
    await userEvent.keyboard("{Escape}");
    expect(onDismiss).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Stay" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Log out" })).toBeDisabled();
  });

  it("lets only the buttons decide when closeOnBackdrop is false", async () => {
    const { onDismiss } = setup({ closeOnBackdrop: false });
    await userEvent.keyboard("{Escape}");
    expect(onDismiss).not.toHaveBeenCalled();
  });

  it("shows an error message when given one", () => {
    setup({ error: "Could not log out" });
    expect(screen.getByText("Could not log out")).toBeInTheDocument();
  });
});
