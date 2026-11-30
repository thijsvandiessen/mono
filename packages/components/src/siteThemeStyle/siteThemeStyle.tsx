import { type SiteTheme, themeToCss } from "@mono/site-config";

interface Props {
  /** The site's theme, `siteConfig.theme`. */
  theme: SiteTheme;
}

/**
 * The theme's design tokens and font faces as a stylesheet. Render it once in
 * the root layout; React hoists it into <head>. `Body` already includes it.
 */
export const SiteThemeStyle = ({ theme }: Props) => (
  <style href="site-theme" precedence="default">
    {themeToCss(theme)}
  </style>
);
