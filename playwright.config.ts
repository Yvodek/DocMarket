import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests", workers: 1, fullyParallel: false,
  timeout: 240_000, expect: { timeout: 20_000 },
  use: { baseURL: process.env.PLAYWRIGHT_BASE_URL || "http://localhost:3000", channel: "chrome", headless: true, actionTimeout: 20_000, navigationTimeout: 45_000, viewport: { width: 1440, height: 900 }, screenshot: "only-on-failure", trace: "off" },
  reporter: "list",
});
