import { beforeEach, describe, expect, it } from "vitest";
import { selectCartCount, useCartStore } from "./cart-store";

const get = () => useCartStore.getState();

describe("cart store", () => {
  beforeEach(() => get().clear());

  it("adds items and stacks quantities on the same line", () => {
    get().addItem("chicken-gravy");
    get().addItem("chicken-gravy", 2);
    expect(get().cart).toEqual({ "chicken-gravy": 3 });
  });

  it("keeps sized dishes as separate lines", () => {
    get().addItem("biryani:half");
    get().addItem("biryani:full");
    expect(Object.keys(get().cart).sort()).toEqual(["biryani:full", "biryani:half"]);
  });

  it("ignores zero, negative, NaN and empty-key adds", () => {
    get().addItem("a", 0);
    get().addItem("a", -2);
    get().addItem("a", Number.NaN);
    get().addItem("", 1);
    expect(get().cart).toEqual({});
  });

  it("drops a line when the last unit is removed", () => {
    get().addItem("a", 2);
    get().decrementItem("a");
    expect(get().cart).toEqual({ a: 1 });
    get().decrementItem("a");
    expect(get().cart).toEqual({});
  });

  it("does nothing when decrementing a line that is not in the cart", () => {
    get().addItem("a");
    get().decrementItem("missing");
    expect(get().cart).toEqual({ a: 1 });
  });

  it("removeItem deletes the whole line", () => {
    get().addItem("a", 5);
    get().addItem("b");
    get().removeItem("a");
    expect(get().cart).toEqual({ b: 1 });
  });

  it("setCart accepts a value or an updater like React setState", () => {
    get().setCart({ a: 1 });
    get().setCart((prev) => ({ ...prev, b: 2 }));
    expect(get().cart).toEqual({ a: 1, b: 2 });
  });

  it("never mutates the previous cart object", () => {
    get().addItem("a");
    const before = get().cart;
    get().addItem("b");
    expect(before).toEqual({ a: 1 });
    expect(get().cart).not.toBe(before);
  });

  it("counts items across lines", () => {
    get().addItem("a", 2);
    get().addItem("b", 3);
    expect(selectCartCount(get())).toBe(5);
  });

  it("clear empties the cart", () => {
    get().addItem("a");
    get().clear();
    expect(get().cart).toEqual({});
  });
});
