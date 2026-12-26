import { describe, expect, it } from "vitest";

import { createManifest, createRobots } from "./metadataRoutes.js";
import type { PosterPalette } from "./poster.js";
import { defineSiteConfig } from "./siteConfig.js";
import { type SiteThemeInput, resolveTheme } from "./theme.js";

const theme: SiteThemeInput = {
  colors: {
    background: "#ffffff",
    light: "#eef1f4",
    grey: "#a0aab5",
    primary: "#123456",
    primaryDark: "#0a1a2a",
    primaryLight: "#a9c4e8",
    secondary: "#1d6b5e",
    secondaryLight: "#ffeedd",
  },
  fonts: {
    sans: { family: "system-sans", fallback: "sans-serif" },
    serif: { family: "system-serif", fallback: "serif" },
  },
};

describe("defineSiteConfig", () => {
  it("fills in the defaults", () => {
    expect(defineSiteConfig({ name: "Acme", url: "https://www.acme.test/", theme })).toEqual({
      name: "Acme",
      description: "",
      url: "https://www.acme.test",
      domain: "www.acme.test",
      locale: "nl",
      languageTag: "nl-NL",
      timeZone: "Europe/Amsterdam",
      favicon: "/favicon.ico",
      disallow: ["/style-guide"],
      theme: resolveTheme(theme),
      manifest: {},
    });
  });

  it("refuses a poster colour that can't be drawn", () => {
    const palette: PosterPalette = {
      background: "#ffffff",
      glows: ["#ffffff", "#ffffff", "#ffffff", "#ffffff"],
      brand: "#000000",
      text: "#000000",
      moon: "#ffffff",
      accent: "#000000",
      ink: "#000000",
    };
    const withWinter = (winter: PosterPalette) =>
      defineSiteConfig({
        name: "Acme",
        url: "https://acme.test",
        theme,
        poster: {
          kicker: "Orchestra",
          brand: ["Acme"],
          palettes: { winter, spring: palette, summer: palette, autumn: palette },
        },
      });

    expect(withWinter(palette).poster?.brand).toEqual(["Acme"]);
    expect(() => withWinter({ ...palette, moon: "moonlight" })).toThrow(/moonlight/);
  });

  it("keeps the values a site sets", () => {
    const config = defineSiteConfig({
      name: "Acme",
      url: "https://acme.test",
      theme,
      locale: "en",
      languageTag: "en-US",
      timeZone: "America/New_York",
      disallow: [],
    });
    expect(config).toEqual(
      expect.objectContaining({
        locale: "en",
        languageTag: "en-US",
        timeZone: "America/New_York",
        disallow: [],
      }),
    );
  });

  it("derives the language tag from the locale", () => {
    expect(
      defineSiteConfig({ name: "Acme", url: "https://acme.test", theme, locale: "en" }),
    ).toEqual(expect.objectContaining({ languageTag: "en-GB" }));
  });

  it("rejects a relative url", () => {
    expect(() => defineSiteConfig({ name: "Acme", url: "acme.test", theme })).toThrow(
      /absolute URL/,
    );
  });

  it("rejects an unsupported locale", () => {
    expect(() =>
      // @ts-expect-error -- testing a value the type does not allow
      defineSiteConfig({ name: "Acme", url: "https://acme.test", theme, locale: "fr" }),
    ).toThrow(/Unsupported locale/);
  });
});

describe("metadata routes", () => {
  const config = defineSiteConfig({ name: "Acme", url: "https://acme.test", theme, locale: "en" });

  it("points robots at the sitemap", () => {
    expect(createRobots(config)).toEqual({
      rules: { userAgent: "*", allow: "/", disallow: ["/style-guide"] },
      sitemap: "https://acme.test/sitemap.xml",
    });
  });

  it("builds the manifest from the config", () => {
    expect(createManifest(config)).toEqual(
      expect.objectContaining({
        name: "Acme",
        short_name: "Acme",
        lang: "en-GB",
        start_url: "/",
        display: "standalone",
        background_color: "#ffffff",
        theme_color: "#123456",
        icons: [{ src: "/favicon.ico", sizes: "any" }],
      }),
    );
  });

  it("uses the manifest settings a site sets", () => {
    const icons = [{ src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" }];
    const manifest = createManifest(
      defineSiteConfig({
        name: "Acme Inc.",
        url: "https://acme.test",
        theme,
        manifest: { shortName: "Acme", themeColor: "#123456", icons },
      }),
    );
    expect(manifest).toEqual(
      expect.objectContaining({ short_name: "Acme", theme_color: "#123456", icons }),
    );
  });
});
