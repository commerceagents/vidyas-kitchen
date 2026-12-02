import { describe, expect, it, vi } from "vitest";

// delivery-promo imports a server Supabase client; pricing only needs its types.
vi.mock("@/lib/supabase-server", () => ({ createServerSupabase: vi.fn() }));

import {
  ORDER_DELIVERY_INR,
  ORDER_PACKAGING_INR,
  computeOrderBreakdownFromItemSubtotal,
  getOrderDisplayTotal,
  orderItemsSubtotal,
} from "./order-pricing";
import {
  DEFAULT_DELIVERY_PROMO,
  deliveryPromoApplies,
  deliveryPromoMode,
  deliveryPromoSummary,
  parseDeliveryPromoRow,
} from "./delivery-promo";

describe("order breakdown", () => {
  it("adds packaging, delivery and 5% GST to the item subtotal", () => {
    const b = computeOrderBreakdownFromItemSubtotal(400);
    expect(b).toEqual({
      itemsSubtotal: 400,
      packaging: ORDER_PACKAGING_INR,
      delivery: ORDER_DELIVERY_INR,
      gst: 20,
      computedTotal: 475,
    });
  });

  it("makes delivery free when an active promo's minimum is met", () => {
    const promo = { active: true, discountInr: 35, minOrderInr: 300 };
    expect(computeOrderBreakdownFromItemSubtotal(300, { deliveryPromo: promo }).delivery).toBe(0);
    expect(computeOrderBreakdownFromItemSubtotal(299, { deliveryPromo: promo }).delivery).toBe(35);
  });

  it("never lets a promo push delivery below zero", () => {
    const promo = { active: true, discountInr: 500, minOrderInr: 0 };
    expect(computeOrderBreakdownFromItemSubtotal(100, { deliveryPromo: promo }).delivery).toBe(0);
  });

  it("ignores an inactive promo", () => {
    const promo = { active: false, discountInr: 35, minOrderInr: 0 };
    expect(computeOrderBreakdownFromItemSubtotal(100, { deliveryPromo: promo }).delivery).toBe(35);
  });

  it("sums line items safely", () => {
    expect(orderItemsSubtotal([{ quantity: 2, unit_price: 150 }, { quantity: 1, unit_price: null }])).toBe(300);
  });

  it("prefers the stored total, else recomputes", () => {
    expect(getOrderDisplayTotal({ total_amount: 612.4 })).toBe(612);
    expect(getOrderDisplayTotal({ items: [{ quantity: 2, unit_price: 200 }] })).toBe(
      Math.round(computeOrderBreakdownFromItemSubtotal(400).computedTotal),
    );
  });
});

describe("delivery promo helpers", () => {
  it("parses a row and clamps bad numbers", () => {
    expect(parseDeliveryPromoRow({ active: 1, discount_inr: -5, min_order_inr: -1 })).toEqual({
      active: true,
      discountInr: 1,
      minOrderInr: 0,
    });
    expect(parseDeliveryPromoRow(null)).toBe(DEFAULT_DELIVERY_PROMO);
  });

  it("applies only when active, over the minimum and discounting something", () => {
    const promo = { active: true, discountInr: 20, minOrderInr: 250 };
    expect(deliveryPromoApplies(250, promo, 35)).toBe(true);
    expect(deliveryPromoApplies(249, promo, 35)).toBe(false);
    expect(deliveryPromoApplies(500, { ...promo, active: false }, 35)).toBe(false);
  });

  it("summarises in plain words", () => {
    expect(deliveryPromoSummary({ active: true, discountInr: 35, minOrderInr: 300 })).toBe(
      "Free delivery on orders over ₹300",
    );
    expect(deliveryPromoSummary({ active: true, discountInr: 10, minOrderInr: 0 })).toBe(
      "₹10 off delivery on every order",
    );
  });

  it("reads the dashboard mode from the minimum", () => {
    expect(deliveryPromoMode({ active: true, discountInr: 35, minOrderInr: 200 })).toBe("free_over_min");
    expect(deliveryPromoMode({ active: true, discountInr: 10, minOrderInr: 0 })).toBe("flat_off");
  });
});
