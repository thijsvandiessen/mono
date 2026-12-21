import { describe, expect, it } from "vitest";

import {
  type SiteThemeInput,
  defaultLayout,
  defaultMotion,
  defaultSurface,
  defaultText,
  resolveTheme,
  themeToCss,
  themeTokens,
} from "./theme.js";

const input: SiteThemeInput = {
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
    sans: {
      family: "brand-sans",
      fallback: "sans-serif",
      faces: [
        { src: "/fonts/brand.woff2" },
        { src: "/fonts/brand-bold.woff", weight: 700, style: "italic" },
      ],
    },
    serif: { family: "system-serif", fallback: "Georgia, serif" },
  },
};

describe("resolveTheme", () => {
  it("keeps the site's colours and fonts and fills in layout and text", () => {
    const theme = resolveTheme(input);
    expect(theme.colors).toEqual(input.colors);
    expect(theme.fonts.sans).toEqual(input.fonts.sans);
    expect(theme.fonts.serif).toEqual({ ...input.fonts.serif, faces: [] });
    expect(theme.layout).toEqual(defaultLayout);
    expect(theme.text).toEqual(defaultText);
    expect(theme.surface).toEqual(defaultSurface);
    expect(theme.motion).toEqual(defaultMotion);
  });

  it("only overrides the surface and motion a site sets", () => {
    const theme = resolveTheme({ ...input, surface: { radius: "0" }, motion: { duration: "0s" } });
    expect(theme.surface).toEqual({ ...defaultSurface, radius: "0" });
    expect(theme.motion).toEqual({ duration: "0s" });
  });

  it("only overrides the layout and text a site sets", () => {
    const theme = resolveTheme({
      ...input,
      layout: { contentWidth: "60ch" },
      text: { size: "1rem" },
    });
    expect(theme.layout).toEqual({ ...defaultLayout, contentWidth: "60ch" });
    expect(theme.text).toEqual({ ...defaultText, size: "1rem" });
  });

  it.each([
    [
      "a color that closes the rule",
      { colors: { ...input.colors, primary: "red} body{display:none" } },
    ],
    ["a color that ends the style element", { colors: { ...input.colors, primary: "</style>" } }],
    [
      "a font family with a quote",
      { fonts: { ...input.fonts, sans: { family: 'a"b', fallback: "serif" } } },
    ],
    ["a layout value that closes the rule", { layout: { contentWidth: "1rem}" } }],
    ["a text value with a semicolon", { text: { lineHeight: "1;color:red" } }],
    ["a surface value that closes the rule", { surface: { shadow: "none}" } }],
    ["a motion value with a semicolon", { motion: { duration: "1s;color:red" } }],
  ])("rejects %s", (_name, override) => {
    expect(() => resolveTheme({ ...input, ...override })).toThrow(/not allowed/);
  });
});

describe("themeToCss", () => {
  it("renders the tokens and the font faces", () => {
    const css = themeToCss(resolveTheme(input));
    expect(css).toContain("--color-secondary-light:#ffeedd");
    expect(css).toContain('--typography-sans:"brand-sans", sans-serif');
    // A font without faces is a system font: only its fallback stack is used.
    expect(css).toContain("--typography-serif:Georgia, serif");
    expect(css).toMatchSnapshot();
  });

  it("renders layout and text settings through the custom properties components read", () => {
    const css = themeToCss(
      resolveTheme({
        ...input,
        layout: { contentWidth: "60ch", spacingDesktop: "6rem" },
        text: { size: "1rem" },
      }),
    );
    expect(css).toContain("--max-content-width:60ch");
    expect(css).toContain("--layout-max-content-width:50rem");
    expect(css).toContain("--layout-default-mobile-spacing:4rem");
    expect(css).toContain("--layout-default-desktop-spacing:6rem");
    expect(css).toContain("--text-size:1rem");
    expect(css).toContain("--text-line-height:1.6");
  });

  it("registers every token with the site's value as its default", () => {
    const theme = resolveTheme(input);
    const css = themeToCss(theme);
    // The fixture has no token that reads another property, so all are registered.
    for (const { property, value } of themeTokens(theme)) {
      expect(css).toMatch(
        new RegExp(
          `@property ${property}\\{syntax:"[^"]+";inherits:true;initial-value:${escape(value)}\\}`,
        ),
      );
    }
    expect(css).toContain(
      '@property --color-primary{syntax:"<color>";inherits:true;initial-value:#123456}',
    );
    expect(css).toContain(
      '@property --motion-duration{syntax:"<time>";inherits:true;initial-value:0.2s}',
    );
  });

  it.each([
    ["8px", "<length>"],
    ["0", "<length>"],
    ["0.5rem", "*"],
    ["1em", "*"],
    ["2vw", "*"],
  ])("registers a %s radius as %s", (radius, syntax) => {
    const css = themeToCss(resolveTheme({ ...input, surface: { radius } }));
    expect(css).toContain(
      `@property --surface-radius{syntax:"${syntax}";inherits:true;initial-value:${radius}}`,
    );
  });
});

describe("themeToCss with a token that reads another property", () => {
  it("only sets it on :root, because an @property initial value can't use var()", () => {
    const css = themeToCss(
      resolveTheme({
        ...input,
        fonts: {
          ...input.fonts,
          sans: { family: "lato", fallback: "var(--font-sans), sans-serif" },
        },
      }),
    );
    expect(css).not.toContain("@property --typography-sans");
    expect(css).toContain("--typography-sans:var(--font-sans), sans-serif");
    expect(css).toContain("@property --typography-serif");
  });
});

const escape = (value: string) => value.replaceAll(/[.*+?^${}()|[\]\\]/g, "\\$&");
