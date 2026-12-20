# Repository Guidelines

## Project Structure & Module Organization

This Turborepo keeps deployable sites in `apps/` (`lundi-bleu` and `vandiessen` are production sites, `example` is a demo site, `storybook` hosts the component style guide) and shared code in `packages/` (`components`, `data`, `hooks`, `next-js`, `search-site`, `site-config`, `utils`, and internal configs: `typescript-config` and `vitest-config`). End-to-end Playwright specs live in `e2e/`, while Terraform and other ops assets sit in `terraform/`. Co-locate feature code with its tests and SCSS under each package’s `src/` folder so tree-shaking and story imports stay predictable.

## Build, Test, and Development Commands

- `pnpm dev` – runs TypeScript in watch mode and starts both Next.js apps via workspace filters.
- `pnpm build` – compiles every workspace (TypeScript build plus package-level builds); required before release.
- `pnpm lint` / `pnpm test` – runs type-aware oxlint (root `.oxlintrc.json`, via `oxlint-tsgolint`) and `oxfmt --check` over the whole repo, and Vitest; gate PRs on both. `pnpm format` applies formatting fixes. `pnpm exec turbo typecheck` type-checks test files, which the package builds leave out.
- `pnpm e2e` – triggers Playwright suites inside `e2e/`.
- `pnpm codegen` – refreshes GraphQL schemas and generated types; run after backend schema updates.

## Coding Style & Naming Conventions

Write modern TypeScript/React with 2-space indentation, double quotes, and module-relative imports resolved via the shared `tsconfig`. Workspace packages should remain scoped as `@mono/<name>` and Next.js pages under `apps/<site>/src/app/<route>`. Enforce formatting through oxfmt and lint through oxlint using the single root `.oxlintrc.json`; avoid manual overrides unless absolutely necessary.

Keep functions pure: take the current time and configuration as arguments. Only `@mono/utils` reads the outside world: `now()` (`clock.ts`) is the one place that reads the clock and `env` (`env.ts`) the one place that reads `process.env`; call them at the edge (a server component, a getter, a route) and pass the value down. Tests then pass fixed values instead of `vi.useFakeTimers().setSystemTime()` or `vi.stubEnv()`, which oxlint refuses outside `env.ts`. A new environment variable gets a getter in `env` and a rule in `envSchema` (`envSchema.ts`): `withSiteConfig` checks the environment against it, so `next dev`, `next build` and `next start` refuse a wrongly configured app.

User-facing texts in `@mono/components` never go inline: add them to the next-intl catalogs in `packages/components/src/messages/` (`nl.ts` is the reference, every other locale must have the same keys) and read them with `useTranslations` (or `getTranslations` in async server components). Everything brand-specific about an app (name, URL, locale, time zone, logo and theme colors and fonts) lives in its root `site.config.ts`, built with `defineSiteConfig` from `@mono/site-config`; read values from there instead of hardcoding them. The theme holds all styling config (colors, fonts, layout widths and spacing, body text); `themeToCss` turns it into the custom properties the component SCSS reads, so add new design tokens to the theme. `@mono/components` is white label: never put a client's colours, fonts or sizes in the package, and never style elements globally there; each component owns its styles in its CSS module. A site's `next.config.ts` is `withSiteConfig(siteConfig)` from `@mono/next-js/config` and its `src/i18n/request.ts` is `createRequestConfig(siteConfig)` from `@mono/components`, so a new white-label app only needs its own `site.config.ts`, `public/` assets and the shared `src/app` routes.

## Testing Guidelines

Prefer colocated Vitest specs using the `*.test.ts(x)` suffix and RTL for component coverage; snapshot files stay beside their tests under `__snapshots__/`. Tests run in the `node` environment by default; a spec that needs the DOM (RTL `render`, `renderHook`, `document`, `window`) opts in with `// @vitest-environment happy-dom` on its first line. Each package's `vitest.config.ts` is `defineReactConfig()` (JSX, tsconfig paths, `src/vitest.setup.ts`) or `defineBaseConfig()` from `@mono/vitest-config`; put shared test settings there, not in a package config. Test files share workers (`isolate: false`), so a test must leave no state behind: the setup files unmount React Testing Library renders after each test, and the shared config restores spies, stubbed globals and env (`restoreMocks`, `unstubGlobals`, `unstubEnvs`). Spy with `vi.spyOn` instead of assigning to a global such as `console.log`, and restore fake timers. CI shuffles the test order to catch leaks; reproduce a failure with `pnpm test --sequence.shuffle --sequence.seed=<seed>`. Keep unit tests deterministic by mocking GraphQL fetchers from `@mono/data`. For integration coverage, add Playwright specs in `e2e/tests/` with descriptive file names (e.g., `navigation.spec.ts`), and execute `pnpm e2e -- --project=chromium` (Lundi Bleu) or `--project=vandiessen` (specs in `e2e/tests/vandiessen/`) before shipping UI changes.

## Commit & Pull Request Guidelines

Follow Conventional Commits as seen in `git log` (`chore(deps): …`, `feat: …`, etc.) so automated changelog tooling remains coherent. Each commit should encapsulate one logical change plus updated snapshots or schema artifacts. PRs must describe the motivation, link to any issue/ticket, list how to validate (`pnpm lint && pnpm test`), and attach UI screenshots when altering visual components. Ensure reviewers can run locally by noting any new env vars or scripts.
