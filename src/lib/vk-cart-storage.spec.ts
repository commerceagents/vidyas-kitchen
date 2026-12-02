import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  clearSavedCart,
  pruneCart,
  readSavedCart,
  readSavedPromo,
  writeSavedCart,
  writeSavedPromo,
} from "./vk-cart-storage";

const DAY = 24 * 60 * 60 * 1000;

describe("saved cart (device storage)", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-10-06T10:00:00+05:30"));
  });
  afterEach(() => vi.useRealTimers());

  it("returns an empty cart when nothing is saved", () => {
    expect(readSavedCart()).toEqual({});
  });

  it("round-trips a cart", () => {
    writeSavedCart({ a: 2, "b:full": 1 });
    expect(readSavedCart()).toEqual({ a: 2, "b:full": 1 });
  });

  it("revives a cart saved the evening before", () => {
    writeSavedCart({ a: 1 });
    vi.advanceTimersByTime(DAY - 1000);
    expect(readSavedCart()).toEqual({ a: 1 });
  });

  it("expires a cart after 24 hours and clears it", () => {
    writeSavedCart({ a: 1 });
    vi.advanceTimersByTime(DAY + 1000);
    expect(readSavedCart()).toEqual({});
    expect(localStorage.getItem("vk_cart")).toBeNull();
  });

  it("drops bad quantities when reading", () => {
    localStorage.setItem(
      "vk_cart",
      JSON.stringify({ cart: { ok: 2, zero: 0, neg: -1, junk: "abc", frac: 2.9 }, updatedAt: Date.now() }),
    );
    expect(readSavedCart()).toEqual({ ok: 2, frac: 2 });
  });

  it("survives corrupted storage", () => {
    localStorage.setItem("vk_cart", "{not json");
    expect(readSavedCart()).toEqual({});
  });

  it("removes the cart and promo when an empty cart is written", () => {
    writeSavedCart({ a: 1 });
    writeSavedPromo("FEAST10");
    writeSavedCart({});
    expect(localStorage.getItem("vk_cart")).toBeNull();
    expect(localStorage.getItem("vk_promo")).toBeNull();
  });

  it("clearSavedCart wipes both keys", () => {
    writeSavedCart({ a: 1 });
    writeSavedPromo("FEAST10");
    clearSavedCart();
    expect(readSavedCart()).toEqual({});
    expect(readSavedPromo()).toBeNull();
  });
});

describe("saved promo", () => {
  it("trims and round-trips a code", () => {
    writeSavedPromo("  FEAST10  ");
    expect(readSavedPromo()).toBe("FEAST10");
  });

  it("clears on blank input", () => {
    writeSavedPromo("X");
    writeSavedPromo("   ");
    expect(readSavedPromo()).toBeNull();
  });
});

describe("pruneCart", () => {
  it("drops dishes the menu no longer offers, including sized lines", () => {
    const known = new Set(["chicken", "biryani"]);
    expect(pruneCart({ chicken: 1, "biryani:half": 2, withdrawn: 3, "gone:full": 1 }, known)).toEqual({
      chicken: 1,
      "biryani:half": 2,
    });
  });
});
