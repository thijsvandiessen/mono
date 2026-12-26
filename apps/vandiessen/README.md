# vandiessen

The website at [vandiessen.com](https://www.vandiessen.com). Its name, colours and other settings are in `site.config.ts`.

```sh
pnpm --filter "@mono/vandiessen^..." build   # the shared packages, once
pnpm --filter @mono/vandiessen dev           # http://localhost:4005
pnpm e2e -- --project=vandiessen
```
