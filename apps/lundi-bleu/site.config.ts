import { defineSiteConfig } from "@mono/site-config";

const dmSans = (file: string) => `/fonts/dm-sans-${file}.woff2`;

/*
 * Everything that makes this site this brand. See SiteConfigInput in
 * @mono/site-config for all options and their defaults.
 */
// Lundi Bleu's primary colour, behind the gold logo.
const navy = "#00204d";

export const siteConfig = defineSiteConfig({
  name: "Lundi Bleu - Strijkorkest",
  description:
    "Lundi Bleu sleept met spetterende concerten het publiek mee langs bekende en minder bekende hoogtepunten uit het strijkersrepertoire.",
  url: "https://www.lundibleu.nl",
  locale: "nl",
  manifest: {
    shortName: "Lundi Bleu",
    backgroundColor: navy,
    themeColor: navy,
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      // The logo sits in the centre 60%, inside the maskable safe zone.
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  },
  theme: {
    colors: {
      background: "#ffffff",
      light: "#e2edef",
      grey: "#899ca0",
      primary: "hsl(215deg 100% 15% / 1)",
      primaryDark: "hsl(215deg 100% 10% / 1)",
      primaryLight: "hsl(215deg 100% 60% / 1)",
      secondary: "hsl(30deg, 80%, 40%)",
      secondaryLight: "hsl(30deg, 90%, 80%)",
    },
    // The orange hover colour of navigation links is the brand accent, but it
    // misses WCAG AA: 4.25:1 on white and 3.56:1 on the submenu. A darker orange
    // (secondary at about 35% lightness) would pass; until that is a brand
    // decision, these two are deliberate exceptions.
    acceptedContrastIssues: ["navigation-hover", "submenu-hover"],
    fonts: {
      sans: {
        family: "dm-sans",
        fallback: "sans-serif",
        faces: [
          { src: dmSans("regular") },
          { src: dmSans("regular-italic"), style: "italic" },
          { src: dmSans("bold"), weight: 700 },
          { src: dmSans("bold-italic"), weight: 700, style: "italic" },
        ],
      },
      serif: {
        family: "dm-serif",
        fallback: "serif",
        faces: [
          { src: "/fonts/dm-serif.woff2" },
          { src: "/fonts/dm-serif-italic.woff2", style: "italic" },
        ],
      },
    },
  },
});
