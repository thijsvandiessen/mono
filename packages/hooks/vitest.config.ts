import { configDefaults, defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";
import path from "node:path";
import react from "@vitejs/plugin-react";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    setupFiles: ["./src/vitest.setup.ts"],
    exclude: [...configDefaults.exclude, "dist/**"],
    pool: "threads",
    isolate: true,
  },
  resolve: {
    tsconfigPaths: true,
    alias: {
      "@mono/data": path.resolve(__dirname, "../data/src"),
    },
  },
});
