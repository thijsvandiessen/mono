# mono-public

Monorepo for small websites, built with Next.js, pnpm and Turborepo.

| App                   | What it is                                    | Dev port |
| --------------------- | --------------------------------------------- | -------- |
| `apps/lundi-bleu`     | Lundi Bleu website                            | 4000     |
| `apps/vandiessen`     | vandiessen.com                                | 4005     |
| `apps/example`        | Demo of the white-label front end             | 3000     |
| `apps/storybook`      | Style guide of the shared components          | 6006     |
| `apps/world-timeline` | Timeline of world history, made with Wikidata | 4020     |

Shared code is in `packages/`, Playwright tests are in `e2e/` and the infrastructure is in `terraform/`.

## Getting started

You need Node.js 24 or later and pnpm.

```sh
pnpm install
pnpm build
pnpm dev                              # every app
pnpm --filter @mono/lundi-bleu dev    # one app
```

The Next.js apps need `NEXT_PUBLIC_DATOCMS_READONLY_TOKEN`, for example in the app's `.env.local`. All variables are in `packages/utils/src/envSchema.ts`. To work without DatoCMS, use the [mock backend](e2e/mock-server/README.md).

## Checks

```sh
pnpm lint
pnpm test
pnpm e2e:install && pnpm e2e:mock
```

See [AGENTS.md](AGENTS.md) for the conventions and all commands.
