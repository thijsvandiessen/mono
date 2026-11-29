import { describe, expect, it } from "vitest";

import { defaultTheme, resolveTheme, themeToCss } from "./theme.js";

describe("resolveTheme", () => {
  it("uses the default theme when a site sets nothing", () => {
    expect(resolveTheme()).toEqual(defaultTheme);
  });

  it("only overrides what a site sets", () => {
    const theme = resolveTheme({
      colors: { primary: "#123456" },
      fonts: { serif: { family: "brand", faces: [{ src: "/fonts/brand.woff2" }] } },
    });
    expect(theme.colors).toEqual({ ...defaultTheme.colors, primary: "#123456" });
    expect(theme.fonts.sans).toEqual(defaultTheme.fonts.sans);
    expect(theme.layout).toEqual(defaultTheme.layout);
    expect(theme.fonts.serif).toEqual({
      ...defaultTheme.fonts.serif,
      family: "brand",
      faces: [{ src: "/fonts/brand.woff2" }],
    });
  });

  it.each([
    ["a color that closes the rule", { colors: { primary: "red} body{display:none" } }],
    ["a color that ends the style element", { colors: { primary: "</style>" } }],
    ["a font family with a quote", { fonts: { sans: { family: 'a"b' } } }],
    ["a layout value that closes the rule", { layout: { contentWidth: "1rem}" } }],
    ["a text value with a semicolon", { text: { lineHeight: "1;color:red" } }],
  ])("rejects %s", (_name, input) => {
    expect(() => resolveTheme(input)).toThrow(/not allowed/);
  });
});

describe("themeToCss", () => {
  it("renders the default theme", () => {
    expect(themeToCss(defaultTheme)).toMatchSnapshot();
  });

  it("renders custom colors and self-hosted fonts", () => {
    const css = themeToCss(
      resolveTheme({
        colors: { secondaryLight: "#ffeedd" },
        fonts: {
          sans: {
            family: "brand-sans",
            fallback: "sans-serif",
            faces: [
              { src: "/fonts/brand.woff2" },
              { src: "/fonts/brand-bold.woff", weight: 700, style: "italic" },
            ],
          },
        },
      }),
    );
    expect(css).toContain("--color-secondary-light:#ffeedd");
    expect(css).toContain('--typography-sans:"brand-sans", sans-serif');
    expect(css).toMatchSnapshot();
  });

  it("renders layout and text settings through the custom properties components read", () => {
    const css = themeToCss(
      resolveTheme({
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
