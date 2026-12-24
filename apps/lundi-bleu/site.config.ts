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
  // Drawn when a concert has no poster. Each palette comes from a real one.
  poster: {
    kicker: "Strijkorkest",
    brand: ["Lundi", "Bleu"],
    seasonWords: {
      winter: ["winter", "nieuwjaar"],
      spring: ["voorjaar", "lente"],
      summer: ["zomer"],
      autumn: ["najaar", "herfst"],
    },
    palettes: {
      // Blue Monday 2025
      winter: {
        background: "#1b3f6b",
        glows: ["#0a2348", "#12395f", "#f0806f", "#0b78a0"],
        brand: "#ffffff",
        text: "#ffffff",
        moon: "#ffd9c4",
        accent: "#c23a5c",
        ink: "#0a2348",
      },
      // Blue Monday 2027
      spring: {
        background: "#d9b4dc",
        glows: ["#b9c6fb", "#c9c4f6", "#f3a9cb", "#6f8fd6"],
        brand: "#24406b",
        text: "#24406b",
        moon: "#ffffff",
        accent: "#8a55a8",
        ink: "#24406b",
      },
      // Midzomernacht 2025
      summer: {
        background: "#eda878",
        glows: ["#f5925a", "#86dfcd", "#f4473f", "#f0dcc0"],
        brand: "#ffffff",
        text: "#33233f",
        moon: "#fff6df",
        accent: "#d13a22",
        ink: "#33233f",
      },
      // Blue Sunday 2026
      autumn: {
        background: "#cda455",
        glows: ["#f3e3a4", "#c1873a", "#d9ad5a", "#4b2b2c"],
        brand: "#2a1fc4",
        text: "#2a1fc4",
        moon: "#fffbe6",
        accent: "#a3621a",
        ink: "#2a1fc4",
      },
    },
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
