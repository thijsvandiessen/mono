import { defineSiteConfig } from "@mono/site-config";

/*
 * Everything that makes this site this brand. See SiteConfigInput in
 * @mono/site-config for all options and their defaults. This example has a
 * neutral theme with system fonts, so it needs no font files.
 */
export const siteConfig = defineSiteConfig({
  name: "Example",
  url: "https://www.example.nl",
  locale: "en",
  logo: { src: "/img/logo.svg", alt: "Example", width: 175, height: 40 },
  theme: {
    colors: {
      background: "#ffffff",
      light: "#eef1f4",
      grey: "#8a94a0",
      primary: "hsl(220deg 25% 18%)",
      primaryDark: "hsl(220deg 30% 10%)",
      primaryLight: "hsl(220deg 60% 75%)",
      secondary: "hsl(170deg 60% 30%)",
      secondaryLight: "hsl(170deg 50% 80%)",
    },
    fonts: {
      sans: {
        family: "system-sans",
        fallback:
          'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
      },
      serif: {
        family: "system-serif",
        fallback: 'Georgia, Cambria, "Times New Roman", Times, serif',
      },
    },
  },
});
