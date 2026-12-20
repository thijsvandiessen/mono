import { configDefaults, defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    exclude: [...configDefaults.exclude, "dist/**"],
    pool: "threads",
    isolate: true,
    restoreMocks: true,
    unstubEnvs: true,
    unstubGlobals: true,
  },
});
