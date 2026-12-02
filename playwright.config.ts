import { defineConfig, devices } from "@playwright/test";

/**
 * End-to-end smoke tests for the customer app.
 *
 *   npm run build            # once
 *   npm run test:e2e         # starts `next start` on :3100 and runs both projects
 *
 * The tests never call a real backend: they cover what a customer sees before
 * signing in (login form, legal pages, the desktop "scan to order" landing) so
 * they run anywhere. The server is started with placeholder env values, which
 * is why "Send OTP" answers "SMS service is not configured" — and that is
 * exactly the path one test asserts on.
 */
const PORT = 3100;
const baseURL = process.env.E2E_BASE_URL ?? `http://localhost:${PORT}`;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: { baseURL, trace: "on-first-retry" },
  projects: [
    { name: "mobile", testMatch: /.*\.mobile\.spec\.ts/, use: { ...devices["Pixel 7"] } },
    {
      name: "desktop",
      testMatch: /.*\.desktop\.spec\.ts/,
      use: { viewport: { width: 1280, height: 800 } },
    },
    { name: "legal", testMatch: /.*\.legal\.spec\.ts/, use: { ...devices["Desktop Chrome"] } },
  ],
  webServer: process.env.E2E_BASE_URL
    ? undefined
    : {
        command: `npm run start -- -p ${PORT}`,
        url: baseURL,
        reuseExistingServer: !process.env.CI,
        timeout: 120_000,
        env: {
          // Placeholders only — enough for the app to boot, not to reach any service.
          NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co",
          NEXT_PUBLIC_SUPABASE_ANON_KEY: "e2e-placeholder",
          SUPABASE_SERVICE_ROLE_KEY: "e2e-placeholder",
          NEXT_PUBLIC_FIREBASE_API_KEY: "e2e-placeholder",
          NEXT_PUBLIC_MAPBOX_TOKEN: "pk.e2e-placeholder",
          VK_SESSION_SECRET: "e2e-placeholder-session-secret-0123456789",
          VK_OTP_SECRET: "e2e-placeholder-otp-secret",
        },
      },
});
