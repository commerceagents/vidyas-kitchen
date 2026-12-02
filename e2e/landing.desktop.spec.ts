import { expect, test } from "@playwright/test";

// The app is phone-first, so a laptop visitor is asked to scan and open it on a phone.
test("desktop visitors see the scan-to-order landing, not the phone app", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("Scan with your phone to open Vidya's Kitchen")).toBeVisible({
    timeout: 20_000,
  });
  await expect(page.getByRole("button", { name: "Send OTP" })).toHaveCount(0);
});
