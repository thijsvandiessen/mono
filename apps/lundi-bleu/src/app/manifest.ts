import type { MetadataRoute } from "next";

import { locale } from "../i18n/config";

// Lundi Bleu's primary colour (--color-primary), behind the gold logo.
const navy = "#00204d";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Lundi Bleu - Strijkorkest",
    short_name: "Lundi Bleu",
    description:
      "Lundi Bleu sleept met spetterende concerten het publiek mee langs bekende en minder bekende hoogtepunten uit het strijkersrepertoire.",
    lang: locale,
    start_url: "/",
    display: "standalone",
    background_color: navy,
    theme_color: navy,
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      // The logo sits in the centre 60%, inside the maskable safe zone.
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
