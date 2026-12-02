import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ShoppingBag, Heart } from "@phosphor-icons/react";
import { CenterSpinner, EMPTY_ICON_COLOR, EmptyState } from "./EmptyState";
import { C } from "./mobile-design-tokens";

/** The blank-slate used by the cart, favourites and the order tabs. */
const meta = {
  title: "Mobile/EmptyState",
  component: EmptyState,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof EmptyState>;

export default meta;
type Story = StoryObj<typeof meta>;

export const EmptyCart: Story = {
  args: {
    icon: <ShoppingBag size={32} weight="thin" color={EMPTY_ICON_COLOR} />,
    text: "Your cart is empty. Pick something from today's menu.",
  },
};

export const EmptyFavourites: Story = {
  args: {
    icon: <Heart size={32} weight="thin" color={EMPTY_ICON_COLOR} />,
    text: "Dishes you heart will wait for you here.",
  },
};

export const WithAction: Story = {
  args: {
    ...EmptyCart.args,
    action: (
      <button
        type="button"
        style={{
          height: 44,
          padding: "0 20px",
          border: "none",
          borderRadius: 14,
          background: C.red,
          color: C.white,
          fontWeight: 800,
          fontFamily: C.mono,
        }}
      >
        Browse menu
      </button>
    ),
  },
};

export const Spinner: StoryObj<typeof CenterSpinner> = {
  render: () => <CenterSpinner label="Loading orders" />,
};
