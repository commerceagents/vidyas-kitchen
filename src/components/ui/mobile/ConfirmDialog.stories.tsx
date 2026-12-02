import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";
import { ConfirmDialog } from "./ConfirmDialog";

/**
 * The one yes/no card for the customer app. Logout, remove-from-favourites and
 * cancel-order all use it so the quiet button and the red button never drift.
 */
const meta = {
  title: "Mobile/ConfirmDialog",
  component: ConfirmDialog,
  parameters: { layout: "fullscreen" },
  args: {
    open: true,
    title: "Log out?",
    body: "You will need your phone number to sign in again.",
    dismissLabel: "Stay",
    confirmLabel: "Log out",
    onDismiss: fn(),
    onConfirm: fn(),
  },
} satisfies Meta<typeof ConfirmDialog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const CancelOrder: Story = {
  args: {
    title: "Cancel this order?",
    body: "Your Sunday dinner slot will be released and a refund starts right away.",
    dismissLabel: "Keep order",
    confirmLabel: "Cancel order",
  },
};

/** While the request is in flight both buttons lock and Escape does nothing. */
export const Busy: Story = { args: { busy: true } };

export const WithError: Story = { args: { error: "Could not reach the server. Try again." } };

/** For flows where only the two buttons may decide: backdrop and Escape are ignored. */
export const BackdropLocked: Story = { args: { closeOnBackdrop: false } };
