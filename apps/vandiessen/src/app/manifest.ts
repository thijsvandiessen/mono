import type { MetadataRoute } from "next";

import { locale } from "../i18n/config";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Thijs van Diessen",
    short_name: "van Diessen",
    description: "Thijs van Diessen, a creative software engineer.",
    lang: locale,
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      // The "t" stays inside the maskable safe zone.
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
