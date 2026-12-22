import { fileURLToPath } from "node:url";

import react from "@vitejs/plugin-react";
import { configDefaults, defineConfig, mergeConfig, type ViteUserConfig } from "vitest/config";

/*
 * Every test file runs isolated, with its own module graph and environment.
 * A test must still leave no state behind for the next test: the configs
 * restore spies, stubbed globals and env before every test, `setup.ts` does
 * so again when a test file ends and reloads the workspace's modules for every
 * test file, and the setup files of the packages that render unmount React
 * Testing Library renders. Together they let test files share a worker; try it
 * with `pnpm test --no-isolate`.
 */
const base = (): ViteUserConfig =>
  defineConfig({
    test: {
      environment: "node",
      exclude: [...configDefaults.exclude, "dist/**"],
      pool: "threads",
      isolate: true,
      restoreMocks: true,
      setupFiles: [fileURLToPath(new URL("./setup.ts", import.meta.url))],
      unstubEnvs: true,
      unstubGlobals: true,
    },
  });

/**
 * The Vitest config of a package without React code. `overrides` is merged in.
 */
export const defineBaseConfig = (overrides: ViteUserConfig = {}): ViteUserConfig =>
  mergeConfig(base(), overrides);

/**
 * The Vitest config of a package with React code: compiles JSX, resolves the
 * package's tsconfig paths and runs its `src/vitest.setup.ts` before every test
 * file, after the shared `setup.ts`. `overrides` is merged in.
 */
export const defineReactConfig = (overrides: ViteUserConfig = {}): ViteUserConfig =>
  mergeConfig(
    mergeConfig(
      base(),
      defineConfig({
        plugins: [react()],
        test: {
          setupFiles: ["./src/vitest.setup.ts"],
        },
        resolve: {
          tsconfigPaths: true,
        },
      }),
    ),
    overrides,
  );
