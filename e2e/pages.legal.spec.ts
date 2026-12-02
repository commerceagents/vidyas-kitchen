import { expect, test } from "@playwright/test";

// Policies are required for payments and app-store listings — they must always load.
const pages = [
  ["/privacy", "Privacy Policy"],
  ["/terms", "Terms of Service"],
  ["/refund-policy", "Refunds & Cancellations"],
  ["/shipping-policy", "Shipping & Delivery Policy"],
  ["/contact", "Contact Us"],
] as const;

for (const [path, heading] of pages) {
  test(`${path} loads with its heading`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1, name: heading })).toBeVisible();
  });
}

test("order history API rejects a request with no valid details", async ({ request }) => {
  const res = await request.get("/api/orders/history");
  expect(res.status()).toBe(400);
});
