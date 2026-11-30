# Repository Guidelines

## Project Structure & Module Organization

This Turborepo keeps deployable sites in `apps/` (`lundi-bleu` and `vandiessen` are production sites, `example` is a demo site, `storybook` hosts the component style guide) and shared code in `packages/` (`components`, `data`, `hooks`, `next-js`, `search-site`, `utils`, and the internal `typescript-config`). End-to-end Playwright specs live in `e2e/`, while Terraform and other ops assets sit in `terraform/`. Co-locate feature code with its tests and SCSS under each package’s `src/` folder so tree-shaking and story imports stay predictable.

## Build, Test, and Development Commands

- `pnpm dev` – runs TypeScript in watch mode and starts both Next.js apps via workspace filters.
- `pnpm build` – compiles every workspace (TypeScript build plus package-level builds); required before release.
- `pnpm lint` / `pnpm test` – runs type-aware oxlint (root `.oxlintrc.json`, via `oxlint-tsgolint`) and `oxfmt --check` over the whole repo, and Vitest; gate PRs on both. `pnpm format` applies formatting fixes. `pnpm exec turbo typecheck` type-checks test files, which the package builds leave out.
- `pnpm e2e` – triggers Playwright suites inside `e2e/`.
- `pnpm codegen` – refreshes GraphQL schemas and generated types; run after backend schema updates.

## Coding Style & Naming Conventions

Write modern TypeScript/React with 2-space indentation, single quotes, and module-relative imports resolved via the shared `tsconfig`. Workspace packages should remain scoped as `@mono/<name>` and Next.js pages under `apps/<site>/src/app/<route>`. Enforce formatting through oxfmt and lint through oxlint using the single root `.oxlintrc.json`; avoid manual overrides unless absolutely necessary.

`@mono/components` is white label: its styles only read the design tokens listed in `packages/components/README.md`, and each app defines their values (and its fonts) in its own theme file. Never put a client's colours, fonts or sizes in the package, and never style elements globally there.

User-facing texts in `@mono/components` never go inline: add them to the next-intl catalogs in `packages/components/src/messages/` (`nl.ts` is the reference, every other locale must have the same keys) and read them with `useTranslations` (or `getTranslations` in async server components). Each app picks its locale in `src/i18n/config.ts`.

## Testing Guidelines

Prefer colocated Vitest specs using the `*.test.ts(x)` suffix and RTL for component coverage; snapshot files stay beside their tests under `__snapshots__/`. Tests run in the `node` environment by default; a spec that needs the DOM (RTL `render`, `renderHook`, `document`, `window`) opts in with `// @vitest-environment happy-dom` on its first line. Keep unit tests deterministic by mocking GraphQL fetchers from `@mono/data`. For integration coverage, add Playwright specs in `e2e/tests/` with descriptive file names (e.g., `navigation.spec.ts`), and execute `pnpm e2e -- --project=chromium` (Lundi Bleu) or `--project=vandiessen` (specs in `e2e/tests/vandiessen/`) before shipping UI changes.

## Commit & Pull Request Guidelines

Follow Conventional Commits as seen in `git log` (`chore(deps): …`, `feat: …`, etc.) so automated changelog tooling remains coherent. Each commit should encapsulate one logical change plus updated snapshots or schema artifacts. PRs must describe the motivation, link to any issue/ticket, list how to validate (`pnpm lint && pnpm test`), and attach UI screenshots when altering visual components. Ensure reviewers can run locally by noting any new env vars or scripts.
