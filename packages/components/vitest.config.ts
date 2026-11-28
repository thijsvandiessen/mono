import react from "@vitejs/plugin-react";
import { configDefaults, defineConfig } from "vitest/config";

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
  },
});
