import type { SiteConfig } from "@mono/site-config";
import { setDefaultContentLanguage, validateEnv } from "@mono/utils";
import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

import { customNextConfig } from "./nextConfig.js";

type Rewrites = Awaited<ReturnType<NonNullable<NextConfig["rewrites"]>>>;
type Headers = Awaited<ReturnType<NonNullable<NextConfig["headers"]>>>;

export interface WithSiteConfigOptions {
  /** The app's next-intl request config, relative to the app. Defaults to `./src/i18n/request.ts`. */
  requestConfig?: string;
}

/* Runs both functions and joins their results, so a site adds to the shared list. */
const joinRewrites = async (
  shared: NextConfig["rewrites"],
  site: NextConfig["rewrites"],
): Promise<Rewrites> => {
  const [base, extra] = await Promise.all([shared?.() ?? [], site?.() ?? []]);
  if (Array.isArray(base) && Array.isArray(extra)) return [...base, ...extra];
  // A site that uses the beforeFiles/afterFiles/fallback form takes over completely.
  return site ? extra : base;
};

const joinHeaders = async (
  shared: NextConfig["headers"],
  site: NextConfig["headers"],
): Promise<Headers> => {
  const [base, extra] = await Promise.all([shared?.() ?? [], site?.() ?? []]);
  return [...base, ...extra];
};

/**
 * The whole Next.js config of a white-label site, built from its
 * `site.config.ts`. It applies the shared defaults (security headers, CSP,
 * images, the GraphQL rewrite), sets up next-intl, makes the site's
 * language tag the content language of CMS requests and checks the
 * environment variables, throwing when one is missing or invalid.
 *
 * `nextConfig` is for what one site needs on top: its fields override the
 * shared ones, except `headers`, `rewrites`, `env` and `images.remotePatterns`,
 * which are added to the shared ones.
 *
 * ```ts
 * // next.config.ts
 * import { withSiteConfig } from "@mono/next-js/config";
 * import { siteConfig } from "./site.config";
 *
 * export default withSiteConfig(siteConfig);
 * ```
 */
export const withSiteConfig = (
  siteConfig: SiteConfig,
  nextConfig: NextConfig = {},
  { requestConfig = "./src/i18n/request.ts" }: WithSiteConfigOptions = {},
): NextConfig => {
  const shared = customNextConfig();

  /*
   * `env` inlines the value into bundled code. Setting it on process.env as
   * well covers server code that reads it at runtime, as next.config runs in
   * the same process as `next build` and `next start`. An explicitly set
   * NEXT_PUBLIC_CONTENT_LANGUAGE still wins.
   */
  const contentLanguage = setDefaultContentLanguage(siteConfig.languageTag);

  // next.config runs first in `next dev`, `next build` and `next start`, so a
  // wrongly configured app stops here with every problem listed.
  validateEnv();

  const withNextIntl = createNextIntlPlugin(requestConfig);

  return withNextIntl({
    ...shared,
    ...nextConfig,
    env: {
      ...shared.env,
      NEXT_PUBLIC_CONTENT_LANGUAGE: contentLanguage,
      ...nextConfig.env,
    },
    images: {
      ...shared.images,
      ...nextConfig.images,
      remotePatterns: [
        ...(shared.images?.remotePatterns ?? []),
        ...(nextConfig.images?.remotePatterns ?? []),
      ],
    },
    rewrites: () => joinRewrites(shared.rewrites, nextConfig.rewrites),
    headers: () => joinHeaders(shared.headers, nextConfig.headers),
  });
};
