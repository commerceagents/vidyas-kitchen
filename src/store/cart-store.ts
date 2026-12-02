import { create } from "zustand";
import type { Cart } from "@/lib/vk-cart-storage";

/** A copy of the cart without one line. */
function without(cart: Cart, key: string): Cart {
  const next = { ...cart };
  delete next[key];
  return next;
}

/**
 * Cart state, held in one Zustand store instead of a useState inside
 * MobileShell. Any screen (checkout, floating bar, dish drawer) can now read
 * or change the cart without the shell passing it down as props.
 *
 * Persistence is deliberately NOT done here. `vk-cart-storage` already owns the
 * 24-hour device storage rules, and MobileShell writes through it whenever the
 * cart changes. This store only holds the live value.
 *
 * Keys are either "<dishId>" or "<dishId>:<variant>" for sized dishes.
 */
export type CartUpdater = Cart | ((prev: Cart) => Cart);

type CartState = {
  cart: Cart;
  /** Same contract as a React setState: pass a value or an updater function. */
  setCart: (next: CartUpdater) => void;
  /** Adds `qty` (default 1) of a line. Ignores zero, negative and NaN. */
  addItem: (key: string, qty?: number) => void;
  /** Takes one off a line and drops the line when it reaches zero. */
  decrementItem: (key: string) => void;
  /** Removes a line completely. */
  removeItem: (key: string) => void;
  clear: () => void;
};

export const useCartStore = create<CartState>()((set) => ({
  cart: {},

  setCart: (next) =>
    set((state) => ({ cart: typeof next === "function" ? next(state.cart) : next })),

  addItem: (key, qty = 1) =>
    set((state) => {
      const n = Math.floor(Number(qty));
      if (!key || !Number.isFinite(n) || n <= 0) return state;
      return { cart: { ...state.cart, [key]: (state.cart[key] ?? 0) + n } };
    }),

  decrementItem: (key) =>
    set((state) => {
      const current = state.cart[key];
      if (!current) return state;
      if (current <= 1) return { cart: without(state.cart, key) };
      return { cart: { ...state.cart, [key]: current - 1 } };
    }),

  removeItem: (key) =>
    set((state) => {
      if (!(key in state.cart)) return state;
      return { cart: without(state.cart, key) };
    }),

  clear: () => set({ cart: {} }),
}));

/** Total number of items across every line. */
export const selectCartCount = (state: { cart: Cart }): number =>
  Object.values(state.cart).reduce((sum, qty) => sum + qty, 0);
