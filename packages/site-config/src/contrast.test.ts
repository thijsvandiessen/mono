import { describe, expect, it } from "vitest";

import { contrastRatio, findContrastIssues, parseColor } from "./contrast.js";
import { type ThemeColors, resolveTheme } from "./theme.js";

const readable: ThemeColors = {
  background: "#ffffff",
  light: "#eef1f4",
  grey: "#a0aab5",
  primary: "#123456",
  primaryDark: "#0a1a2a",
  primaryLight: "#a9c4e8",
  secondary: "#1d6b5e",
  secondaryLight: "#ffeedd",
};
const fonts = {
  sans: { family: "system-sans", fallback: "sans-serif" },
  serif: { family: "system-serif", fallback: "serif" },
};

describe("parseColor", () => {
  it.each([
    ["#fff", [255, 255, 255]],
    ["#00204d", [0, 32, 77]],
    ["rgb(0, 32, 77)", [0, 32, 77]],
    ["rgb(0 32 77 / 1)", [0, 32, 77]],
    ["rgb(  0, 32, 77 )", [0, 32, 77]],
    ["rgb(100% 0% 50%)", [255, 0, 127.5]],
    ["rgb(0 32 77 / 100%)", [0, 32, 77]],
  ])("reads %s", (value, rgb) => {
    expect(parseColor(value)).toEqual(rgb);
  });

  it.each(["hsl(215deg 100% 15% / 1)", "hsl(215, 100%, 15%)", "hsla(215, 100%, 15%, 1)"])(
    "reads %s",
    (value) => {
      expect(parseColor(value).map(Math.round)).toEqual([0, 32, 77]);
    },
  );

  it.each(["navy", "rgb(0 0 0 / 0.5)", "rgb(0 0 0 / 50%)", "color-mix(in srgb, red, blue)"])(
    "refuses %s, which it can't check",
    (value) => {
      expect(() => parseColor(value)).toThrow(/Cannot check/);
    },
  );

  it("refuses an unclosed function without backtracking", () => {
    const start = performance.now();
    expect(() => parseColor(`rgb(${" ".repeat(50_000)}`)).toThrow(/Cannot check/);
    expect(performance.now() - start).toBeLessThan(100);
  });
});

describe("contrastRatio", () => {
  it("matches the WCAG extremes", () => {
    expect(contrastRatio([0, 0, 0], [255, 255, 255])).toBeCloseTo(21);
    expect(contrastRatio([119, 119, 119], [119, 119, 119])).toBe(1);
  });
});

describe("findContrastIssues", () => {
  it("passes a readable theme", () => {
    expect(findContrastIssues(readable)).toEqual([]);
  });

  it("models the darkened tertiary button background", () => {
    // White on this orange is 4.2:1, darkened 10% it is 5.3:1.
    const issues = findContrastIssues({ ...readable, secondary: "hsl(30deg, 80%, 40%)" });
    expect(issues.map(({ pair }) => pair)).not.toContain("tertiary-button");
  });

  it("reports every pair a colour breaks", () => {
    const issues = findContrastIssues({ ...readable, primary: "#7a9cc6" });
    expect(issues.map(({ pair }) => pair)).toEqual([
      "link",
      "text-on-primary",
      "heading-on-primary",
      "secondary-button-suffix",
      "secondary-button-hover-suffix",
      "tertiary-button-hover-suffix",
    ]);
  });
});

describe("resolveTheme contrast check", () => {
  it("rejects a theme with unreadable text and names the pair", () => {
    expect(() => resolveTheme({ colors: { ...readable, primaryDark: "#cccccc" }, fonts })).toThrow(
      /body-text \(Body text \(Body\)\): 1\.6\d:1/,
    );
  });

  it("allows a failing pair the site accepts on purpose", () => {
    const colors = { ...readable, secondary: "#2e8b78" };
    expect(() => resolveTheme({ colors, fonts })).toThrow(/navigation-hover/);
    expect(() =>
      resolveTheme({
        colors,
        fonts,
        acceptedContrastIssues: ["navigation-hover", "submenu-hover"],
      }),
    ).not.toThrow();
  });

  it("rejects an accepted issue that passes, so exceptions don't outlive their fix", () => {
    expect(() =>
      resolveTheme({ colors: readable, fonts, acceptedContrastIssues: ["navigation-hover"] }),
    ).toThrow(/pass now; remove them: navigation-hover/);
  });
});
