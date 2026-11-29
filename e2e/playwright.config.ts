import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  // Look for test files in the "tests" directory, relative to this configuration file.
  testDir: "tests",

  // Run all tests in parallel.
  fullyParallel: true,

  // CI uploads the HTML report (e2e/playwright-report/) as a build artifact.
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",

  projects: [
    // Lundi Bleu, against the live DatoCMS content.
    {
      name: "chromium",
      testIgnore: "vandiessen/**",
      use: { ...devices["Desktop Chrome"], baseURL: "http://127.0.0.1:4000" },
    },
    {
      name: "vandiessen",
      testMatch: "vandiessen/**/*.spec.ts",
      use: { ...devices["Desktop Chrome"], baseURL: "http://127.0.0.1:4005" },
    },
  ],
  webServer: [
    {
      command: "pnpm --filter=@mono/lundi-bleu dev",
      reuseExistingServer: false,
      cwd: "../",
      url: "http://127.0.0.1:4000",
      timeout: 30 * 1000,
    },
    {
      command: "pnpm --filter=@mono/vandiessen dev",
      reuseExistingServer: false,
      cwd: "../",
      url: "http://127.0.0.1:4005",
      timeout: 30 * 1000,
    },
  ],
});
