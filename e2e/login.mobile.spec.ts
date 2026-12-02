import { expect, test } from "@playwright/test";

// A first-time visitor on a phone: splash, then the sign-in form.
test.describe("customer sign-in (phone)", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("button", { name: "Send OTP" })).toBeVisible({ timeout: 15_000 });
  });

  test("shows the welcome form with name and mobile fields", async ({ page }) => {
    await expect(page.getByPlaceholder("Your name")).toBeVisible();
    await expect(page.getByPlaceholder("XXXXX XXXXX")).toBeVisible();
    await expect(page.getByText("Enter your mobile number")).toBeVisible();
  });

  test("keeps Send OTP disabled until a name and a full 10-digit number are given", async ({ page }) => {
    const send = page.getByRole("button", { name: "Send OTP" });
    const phone = page.getByPlaceholder("XXXXX XXXXX");

    await expect(send).toBeDisabled();
    await page.getByPlaceholder("Your name").fill("Test User");
    await phone.fill("123");
    await expect(send).toBeDisabled();
    await phone.fill("9876543210");
    await expect(send).toBeEnabled();
  });

  test("formats the number as XXXXX XXXXX while typing", async ({ page }) => {
    const phone = page.getByPlaceholder("XXXXX XXXXX");
    await phone.fill("9876543210");
    await expect(phone).toHaveValue("98765 43210");
  });

  test("greets the customer by first name as they type", async ({ page }) => {
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Hey there.");
    await page.getByPlaceholder("Your name").fill("Test User");
    // "Hey," and "Test." are separate spans, so check the heading's combined text.
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Test.");
  });

  test("shows a clear message when the SMS service is unavailable", async ({ page }) => {
    await page.getByPlaceholder("Your name").fill("Test User");
    await page.getByPlaceholder("XXXXX XXXXX").fill("9876543210");
    await page.getByRole("button", { name: "Send OTP" }).click();
    await expect(page.getByText("SMS service is not configured")).toBeVisible();
  });
});
