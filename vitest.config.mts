import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "node:path";

// Unit and component tests only. They are named *.spec.ts(x) on purpose: the
// repo's older *.test.ts files are standalone tsx scripts (npm run test:wa-routing)
// and must not be picked up here.
export default defineConfig({
  plugins: [react()],
  resolve: { alias: { "@": path.resolve(import.meta.dirname, "src") } },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./vitest.setup.ts"],
    include: ["src/**/*.spec.{ts,tsx}"],
    css: false,
  },
});
