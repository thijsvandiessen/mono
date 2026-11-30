import { defineSiteConfig } from "@mono/site-config";

/*
 * Everything that makes this site this brand. See SiteConfigInput in
 * @mono/site-config for all options and their defaults.
 *
 * The hero always sits on a dark gradient, so these colours do not change in
 * dark mode. Contrast against it is checked by the axe scan in
 * e2e/tests/vandiessen/accessibility.spec.ts.
 */
export const siteConfig = defineSiteConfig({
  name: "Thijs van Diessen",
  description: "Thijs van Diessen, a creative software engineer.",
  url: "https://www.vandiessen.com",
  locale: "en",
  languageTag: "en",
  manifest: {
    shortName: "van Diessen",
    backgroundColor: "#ffffff",
    themeColor: "#ffffff",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      // The "t" stays inside the maskable safe zone.
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  },
  theme: {
    colors: {
      background: "#ffffff",
      light: "#e0f2fe",
      grey: "#94a3b8",
      primary: "#1e1a4d",
      primaryDark: "#110e30",
      primaryLight: "#bfdbfe",
      secondary: "#1e40af",
      secondaryLight: "#e0f2fe",
    },
    fonts: {
      // Lato is loaded with next/font in the root layout, which sets --font-sans.
      sans: { family: "lato", fallback: "var(--font-sans), Helvetica, Arial, sans-serif" },
      serif: { family: "serif", fallback: "Georgia, serif" },
    },
  },
});
