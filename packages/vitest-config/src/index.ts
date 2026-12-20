import react from "@vitejs/plugin-react";
import { configDefaults, defineConfig, mergeConfig, type ViteUserConfig } from "vitest/config";

/*
 * Test files share workers (`isolate: false`), which makes the run about three
 * times faster. A test must then leave no state behind: the configs restore
 * spies, stubbed globals and env after every test, and the setup files of the
 * packages that render unmount React Testing Library renders.
 */
const base = (): ViteUserConfig =>
  defineConfig({
    test: {
      environment: "node",
      exclude: [...configDefaults.exclude, "dist/**"],
      pool: "threads",
      isolate: false,
      restoreMocks: true,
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
 * file. `overrides` is merged in.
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
