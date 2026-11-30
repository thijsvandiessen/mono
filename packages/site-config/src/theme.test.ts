import { describe, expect, it } from "vitest";

import {
  type SiteThemeInput,
  defaultLayout,
  defaultText,
  resolveTheme,
  themeToCss,
} from "./theme.js";

const input: SiteThemeInput = {
  colors: {
    background: "#ffffff",
    light: "#eeeeee",
    grey: "#888888",
    primary: "#123456",
    primaryDark: "#0a1a2a",
    primaryLight: "#89abcd",
    secondary: "#8a4a10",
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
});
