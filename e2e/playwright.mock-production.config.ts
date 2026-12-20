import { fileURLToPath } from "node:url";

import { defineConfig } from "@playwright/test";

/*
 * Tests for caching behaviour, which `next dev` does not have. They run a
 * production build of the app against the mock GraphQL backend.
 */
const appPort = 4002;
const mockPort = 4011;
const mockUrl = `http://127.0.0.1:${mockPort}/`;
// At least 32 characters, as the environment check in withSiteConfig requires.
const revalidateSecret = "mock-revalidate-secret-for-e2e-tests";
const blockExternalFetch = fileURLToPath(
  new URL("./support/blockExternalFetch.ts", import.meta.url),
);

export default defineConfig({
  testDir: "mock-production-tests",
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  metadata: { mockUrl, revalidateSecret },

  use: {
    baseURL: `http://127.0.0.1:${appPort}`,
  },

  webServer: [
    {
      command: "node mock-server/server.ts",
      url: `${mockUrl}healthcheck`,
      env: { MOCK_GRAPHQL_PORT: String(mockPort) },
      reuseExistingServer: false,
      timeout: 10 * 1000,
    },
    {
      // Starts without .next, as its data cache can hold content of an earlier run.
      command: [
        `node -e "fs.rmSync('.next', { recursive: true, force: true })"`,
        "pnpm exec next build",
        `pnpm exec next start -p ${appPort}`,
      ].join(" && "),
      cwd: "../apps/lundi-bleu",
      url: `http://127.0.0.1:${appPort}/api/healthcheck`,
      env: {
        NEXT_PUBLIC_DATOCMS_GRAPHQL_URL: mockUrl,
        NEXT_PUBLIC_DATOCMS_READONLY_TOKEN: "mock-token",
        NEXT_PUBLIC_GOOGLE_MAPS_API_KEY: "",
        REVALIDATE_SECRET: revalidateSecret,
        NEXT_TELEMETRY_DISABLED: "1",
        NODE_OPTIONS: `--import=${blockExternalFetch}`,
      },
      reuseExistingServer: false,
      timeout: 5 * 60 * 1000,
    },
  ],
});
