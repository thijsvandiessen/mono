import type { ThemeColors } from "./theme.js";

type Rgb = [number, number, number];
type Hsl = [number, number, number];

/** WCAG AA for normal text. */
export const minimumContrast = 4.5;

const hexColor = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;
const functionColor = /^(rgb|hsl)a?\(([^)]*)\)$/i;

const hslToRgb = ([h, s, l]: Hsl): Rgb => {
  const a = s * Math.min(l, 1 - l);
  const channel = (n: number) => {
    const k = (n + h / 30) % 12;
    return 255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)));
  };
  return [channel(0), channel(8), channel(4)];
};

const rgbToHsl = ([r, g, b]: Rgb): Hsl => {
  const [rn, gn, bn] = [r / 255, g / 255, b / 255];
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  const d = max - min;
  if (d === 0) return [0, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1));
  const h = max === rn ? ((gn - bn) / d) % 6 : max === gn ? (bn - rn) / d + 2 : (rn - gn) / d + 4;
  return [(h * 60 + 360) % 360, s, l];
};

/** Reads a number, scaling a percentage to `hundredPercent`. */
const toNumber = (value: string, hundredPercent: number) => {
  const number = Number.parseFloat(value);
  return value.trim().endsWith("%") ? (number / 100) * hundredPercent : number;
};

/**
 * Parses the colour formats a theme uses: `#rgb`, `#rrggbb`, `rgb()` and
 * `hsl()` (comma or space syntax). Anything else can't be checked, so it
 * throws instead of passing silently.
 */
export const parseColor = (value: string): Rgb => {
  const color = value.trim();
  const hex = hexColor.exec(color)?.[1];
  if (hex) {
    const full =
      hex.length === 3
        ? hex
            .split("")
            .map((c) => c + c)
            .join("")
        : hex;
    return [0, 2, 4].map((i) => Number.parseInt(full.slice(i, i + 2), 16)) as Rgb;
  }
  const match = functionColor.exec(color);
  if (match) {
    const [, kind, args] = match;
    const [channels, alpha] = args!.split("/");
    const parts = channels!.split(/[\s,]+/).filter(Boolean);
    const alphaValue = alpha?.trim() ?? (parts.length === 4 ? parts.pop() : undefined);
    if (alphaValue !== undefined && toNumber(alphaValue, 1) < 1) {
      throw new Error(`Cannot check the contrast of a transparent colour: ${value}`);
    }
    const isRgb = kind!.toLowerCase() === "rgb";
    // rgb() channels may be percentages of 255; hsl() keeps its percentages.
    const numbers = parts.map((part) => (isRgb ? toNumber(part, 255) : Number.parseFloat(part)));
    if (numbers.length === 3 && numbers.every(Number.isFinite)) {
      return isRgb
        ? (numbers as Rgb)
        : hslToRgb([numbers[0]!, numbers[1]! / 100, numbers[2]! / 100]);
    }
  }
  throw new Error(`Cannot check the contrast of "${value}": use #hex, rgb() or hsl()`);
};

const luminance = ([r, g, b]: Rgb) => {
  const linear = (c: number) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
};

export const contrastRatio = (a: Rgb, b: Rgb) => {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light! + 0.05) / (dark! + 0.05);
};

/*
 * `color-mix(in hsl, <colour> <share>, black)`, as the button styles use it.
 * Black's hue is powerless, so the hue stays and saturation and lightness
 * scale with the colour's share.
 */
const mixWithBlack = (color: Rgb, share: number): Rgb => {
  const [h, s, l] = rgbToHsl(color);
  return hslToRgb([h, s * share, l * share]);
};

interface ContrastPair {
  /** Where the components show this combination. */
  usage: string;
  text: (colors: Record<keyof ThemeColors, Rgb>) => Rgb;
  background: (colors: Record<keyof ThemeColors, Rgb>) => Rgb;
}

/**
 * Every text colour the components put on a theme colour. Keep this in step
 * with the component SCSS when a component pairs tokens differently.
 */
export const contrastPairs = {
  "body-text": {
    usage: "Body text (Body)",
    text: (c) => c.primaryDark,
    background: (c) => c.background,
  },
  link: {
    usage: "Links in rich text and concert lists (hovered: primaryDark, underlined)",
    text: (c) => c.primary,
    background: (c) => c.background,
  },
  "navigation-hover": {
    usage: "Hovered navigation links",
    text: (c) => c.secondary,
    background: (c) => c.background,
  },
  "submenu-hover": {
    usage: "Hovered links in the navigation submenu",
    text: (c) => c.secondary,
    background: (c) => c.light,
  },
  "text-on-light": {
    usage: "Text on light surfaces (submenu, document block)",
    text: (c) => c.primaryDark,
    background: (c) => c.light,
  },
  "text-on-primary": {
    usage: "Text on primary surfaces (header, footer, primary button)",
    text: (c) => c.background,
    background: (c) => c.primary,
  },
  "heading-on-primary": {
    usage: "Headings on primary surfaces (header, footer, concert page)",
    text: (c) => c.secondaryLight,
    background: (c) => c.primary,
  },
  "secondary-button": {
    usage: "Secondary button",
    text: (c) => c.primaryDark,
    background: (c) => c.primaryLight,
  },
  "secondary-button-suffix": {
    usage: "Suffix of a secondary button",
    text: (c) => c.primary,
    background: (c) => c.primaryLight,
  },
  "secondary-button-hover-suffix": {
    usage: "Suffix of a hovered secondary button",
    text: (c) => c.grey,
    background: (c) => c.primary,
  },
  "tertiary-button": {
    usage: "Tertiary button (secondary darkened 10%)",
    text: (c) => c.background,
    background: (c) => mixWithBlack(c.secondary, 0.9),
  },
  "tertiary-button-hover": {
    usage: "Hovered tertiary button",
    text: (c) => c.primaryDark,
    background: (c) => c.secondaryLight,
  },
  "tertiary-button-hover-suffix": {
    usage: "Suffix of a hovered tertiary button",
    text: (c) => c.primary,
    background: (c) => c.secondaryLight,
  },
} satisfies Record<string, ContrastPair>;

export type ContrastPairId = keyof typeof contrastPairs;

export interface ContrastIssue {
  pair: ContrastPairId;
  usage: string;
  ratio: number;
}

/** The pairs in `contrastPairs` that miss WCAG AA (4.5:1) with these colours. */
export const findContrastIssues = (colors: ThemeColors): ContrastIssue[] => {
  const rgb = Object.fromEntries(
    Object.entries(colors).map(([key, value]) => [key, parseColor(value)]),
  ) as Record<keyof ThemeColors, Rgb>;
  return (Object.entries(contrastPairs) as [ContrastPairId, ContrastPair][])
    .map(([pair, { usage, text, background }]) => ({
      pair,
      usage,
      ratio: contrastRatio(text(rgb), background(rgb)),
    }))
    .filter(({ ratio }) => ratio < minimumContrast);
};
