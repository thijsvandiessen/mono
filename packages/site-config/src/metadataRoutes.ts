import type { MetadataRoute } from "next";

import type { SiteConfig } from "./siteConfig.js";

/** Contents of `app/robots.ts`. */
export const createRobots = (config: SiteConfig): MetadataRoute.Robots => ({
  rules: { userAgent: "*", allow: "/", disallow: config.disallow },
  sitemap: `${config.url}/sitemap.xml`,
});

/** Contents of `app/manifest.ts`. */
export const createManifest = ({
  name,
  description,
  languageTag,
  favicon,
  theme,
  manifest,
}: SiteConfig): MetadataRoute.Manifest => ({
  name,
  short_name: manifest.shortName ?? name,
  description,
  lang: languageTag,
  start_url: "/",
  display: manifest.display ?? "standalone",
  background_color: manifest.backgroundColor ?? theme.colors.background,
  theme_color: manifest.themeColor ?? theme.colors.primary,
  icons: manifest.icons ?? [{ src: favicon, sizes: "any" }],
});
