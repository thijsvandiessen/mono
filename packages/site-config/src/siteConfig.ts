import type { MetadataRoute } from "next";

import { type Locale, defaultLanguageTags, locales } from "./locales.js";
import { type SitePoster, resolvePoster } from "./poster.js";
import { type SiteTheme, type SiteThemeInput, resolveTheme } from "./theme.js";

export interface SiteLogo {
  /** Path (relative to `public/`) or URL of the logo image. */
  src: string;
  alt: string;
  width: number;
  height: number;
}

/** How the site installs as a web app. Everything left out has a default. */
export interface SiteManifest {
  /** Name under the home screen icon. Defaults to `name`. */
  shortName?: string;
  /** Defaults to `standalone`. */
  display?: MetadataRoute.Manifest["display"];
  /** Splash screen color. Defaults to the theme's `background` color. */
  backgroundColor?: string;
  /** Browser UI color. Defaults to the theme's `primary` color. */
  themeColor?: string;
  /** App icons, usually under `/icons/` in `public/`. Defaults to the favicon. */
  icons?: MetadataRoute.Manifest["icons"];
}

/** What a site writes in its `site.config.ts`. Everything optional has a default. */
export interface SiteConfigInput {
  /** Brand name, used in the web app manifest. */
  name: string;
  /** Canonical origin of the production site, for example `https://www.example.com`. */
  url: string;
  /** Short description, used in the web app manifest. */
  description?: string;
  /** Language of the UI texts. Defaults to `nl`. */
  locale?: Locale;
  /** Regional language tag, for example `en-US`. Defaults to one that matches `locale`. */
  languageTag?: string;
  /** IANA time zone dates are shown in. Defaults to `Europe/Amsterdam`. */
  timeZone?: string;
  /** Path (relative to `public/`) of the favicon. Defaults to `/favicon.ico`. */
  favicon?: string;
  /** Paths search engines should not index. Defaults to the style guide. */
  disallow?: string[];
  /** Logo shown in the navigation. No logo is shown when it is left out. */
  logo?: SiteLogo;
  /** Colours, fonts, layout and text. Colours and fonts are required. */
  theme: SiteThemeInput;
  /** Poster drawn for concerts without one. No poster is shown when it is left out. */
  poster?: SitePoster;
  /** Web app manifest settings. */
  manifest?: SiteManifest;
}

export interface SiteConfig extends Required<
  Omit<SiteConfigInput, "description" | "logo" | "poster" | "theme" | "manifest">
> {
  description: string;
  logo?: SiteLogo;
  poster?: SitePoster;
  theme: SiteTheme;
  manifest: SiteManifest;
  /** Host of `url`, for example `www.example.com`. */
  domain: string;
}

export const defineSiteConfig = (input: SiteConfigInput): SiteConfig => {
  const locale = input.locale ?? "nl";
  if (!locales.includes(locale)) {
    throw new Error(`Unsupported locale "${locale}", use one of: ${locales.join(", ")}`);
  }

  let url: URL;
  try {
    url = new URL(input.url);
  } catch {
    throw new Error(`The site url "${input.url}" is not an absolute URL`);
  }

  return {
    name: input.name,
    description: input.description ?? "",
    url: url.origin,
    domain: url.host,
    locale,
    languageTag: input.languageTag ?? defaultLanguageTags[locale],
    timeZone: input.timeZone ?? "Europe/Amsterdam",
    favicon: input.favicon ?? "/favicon.ico",
    disallow: input.disallow ?? ["/style-guide"],
    ...(input.logo ? { logo: input.logo } : {}),
    ...(input.poster ? { poster: resolvePoster(input.poster) } : {}),
    theme: resolveTheme(input.theme),
    manifest: input.manifest ?? {},
  };
};
