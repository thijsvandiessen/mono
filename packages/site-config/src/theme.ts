import { type ContrastPairId, findContrastIssues } from "./contrast.js";

/** The colors components read through `--color-*` custom properties. */
export interface ThemeColors {
  background: string;
  light: string;
  grey: string;
  primary: string;
  primaryDark: string;
  primaryLight: string;
  secondary: string;
  secondaryLight: string;
}

export interface FontFace {
  /** URL of the font file, usually under `/fonts/` in the app's `public/`. */
  src: string;
  weight?: number;
  style?: "normal" | "italic";
}

export interface ThemeFont {
  /** Font family name, also used for the `@font-face` rules. */
  family: string;
  /** Font stack used while the font loads, or when it has no `faces`. */
  fallback: string;
  /** Self-hosted font files. Leave empty for a system font. */
  faces: FontFace[];
}

/** A font as a site sets it: without `faces` it is a system font. */
export type ThemeFontInput = Omit<ThemeFont, "faces"> & { faces?: FontFace[] };

/** Sizes and spacing of the page layout. Any CSS length. */
export interface ThemeLayout {
  /** Maximum width of text content, `--max-content-width`. */
  contentWidth: string;
  /** Maximum width of wider blocks such as documents, `--layout-max-content-width`. */
  wideContentWidth: string;
  /** Space between page sections on small screens, `--layout-default-mobile-spacing`. */
  spacingMobile: string;
  /** Space between page sections from 50rem wide, `--layout-default-desktop-spacing`. */
  spacingDesktop: string;
}

/** Body text settings. */
export interface ThemeText {
  /** Font size of body text, `--text-size`. */
  size: string;
  /** Line height of body text, `--text-line-height`. */
  lineHeight: string;
}

/**
 * Corners, shadows and motion of raised surfaces such as cards, images and
 * menus. Components fall back to these unless a site or a scope overrides them.
 */
export interface ThemeSurface {
  /** Corner radius of cards, images and videos, `--surface-radius`. */
  radius: string;
  /** Corner radius of large blocks such as documents, `--surface-radius-large`. */
  radiusLarge: string;
  /** Shadow under raised cards, `--surface-shadow`. */
  shadow: string;
}

/** Timing of interface transitions. */
export interface ThemeMotion {
  /** Duration of short transitions such as hover colours, `--motion-duration`. */
  duration: string;
}

export interface SiteTheme {
  colors: ThemeColors;
  fonts: {
    /** Body text, read through `--typography-sans`. */
    sans: ThemeFont;
    /** Headings, read through `--typography-serif`. */
    serif: ThemeFont;
  };
  layout: ThemeLayout;
  text: ThemeText;
  surface: ThemeSurface;
  motion: ThemeMotion;
}

/**
 * What a site sets. Colours and fonts are the brand, so every site sets all of
 * them: the package has no brand of its own. Layout, text, surface and motion
 * are structural and default to `defaultLayout`, `defaultText`,
 * `defaultSurface` and `defaultMotion`.
 */
export interface SiteThemeInput {
  colors: ThemeColors;
  fonts: {
    sans: ThemeFontInput;
    serif: ThemeFontInput;
  };
  layout?: Partial<ThemeLayout>;
  text?: Partial<ThemeText>;
  surface?: Partial<ThemeSurface>;
  motion?: Partial<ThemeMotion>;
  /**
   * Colour pairs that may miss WCAG AA (4.5:1). Every other pair in
   * `contrastPairs` must pass, or the theme is rejected. Only list a pair as a
   * deliberate, documented exception.
   */
  acceptedContrastIssues?: ContrastPairId[];
}

export const defaultLayout: ThemeLayout = {
  contentWidth: "48rem",
  wideContentWidth: "50rem",
  spacingMobile: "4rem",
  spacingDesktop: "8rem",
};

export const defaultText: ThemeText = {
  size: "1.125em",
  lineHeight: "1.6",
};

export const defaultSurface: ThemeSurface = {
  radius: "8px",
  radiusLarge: "16px",
  shadow: "rgba(100, 100, 111, 0.2) 0px 7px 29px 0px",
};

export const defaultMotion: ThemeMotion = {
  duration: "0.2s",
};

const resolveFont = ({ faces = [], ...font }: ThemeFontInput): ThemeFont => ({ ...font, faces });

export const resolveTheme = (input: SiteThemeInput): SiteTheme => {
  const theme: SiteTheme = {
    colors: { ...input.colors },
    fonts: { sans: resolveFont(input.fonts.sans), serif: resolveFont(input.fonts.serif) },
    layout: { ...defaultLayout, ...input.layout },
    text: { ...defaultText, ...input.text },
    surface: { ...defaultSurface, ...input.surface },
    motion: { ...defaultMotion, ...input.motion },
  };
  assertSafeTheme(theme);
  assertReadableTheme(theme.colors, input.acceptedContrastIssues ?? []);
  return theme;
};

/*
 * Rejects a theme whose colours make component text unreadable, and an
 * accepted issue that no longer fails, so exceptions don't outlive their fix.
 */
const assertReadableTheme = (colors: ThemeColors, accepted: ContrastPairId[]) => {
  const issues = findContrastIssues(colors);
  const unaccepted = issues.filter(({ pair }) => !accepted.includes(pair));
  if (unaccepted.length > 0) {
    const list = unaccepted
      .map(({ pair, usage, ratio }) => `  - ${pair} (${usage}): ${ratio.toFixed(2)}:1`)
      .join("\n");
    throw new Error(
      `The theme colours miss WCAG AA contrast (4.5:1) for:\n${list}\nAdjust the colours, or list a pair in acceptedContrastIssues as a deliberate exception.`,
    );
  }
  const passing = accepted.filter((pair) => !issues.some((issue) => issue.pair === pair));
  if (passing.length > 0) {
    throw new Error(
      `acceptedContrastIssues lists pairs that pass now; remove them: ${passing.join(", ")}`,
    );
  }
};

/*
 * The theme ends up inside a <style> element. Values come from the site's
 * own config, but rejecting characters that could end a declaration, a rule
 * or the element keeps a typo from breaking the whole stylesheet.
 */
const unsafe = /[<>{};\\]/;
const assertSafeTheme = (theme: SiteTheme) => {
  const values: [string, string][] = [
    ...Object.entries(theme.colors),
    ...Object.entries(theme.layout).map(([key, value]): [string, string] => [
      `layout.${key}`,
      value,
    ]),
    ...(["text", "surface", "motion"] as const).flatMap((group) =>
      Object.entries(theme[group]).map(([key, value]): [string, string] => [
        `${group}.${key}`,
        value,
      ]),
    ),
    ...Object.entries(theme.fonts).flatMap(([name, font]): [string, string][] => [
      [`fonts.${name}.family`, font.family],
      [`fonts.${name}.fallback`, font.fallback],
      ...font.faces.map((face, index): [string, string] => [
        `fonts.${name}.faces[${index}].src`,
        face.src,
      ]),
    ]),
  ];
  for (const [key, value] of values) {
    if (unsafe.test(value) || (key.endsWith("family") && value.includes('"'))) {
      throw new Error(`Theme value ${key} contains characters that are not allowed: ${value}`);
    }
  }
};

const kebab = (key: string) => key.replaceAll(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);

const fontStack = ({ family, fallback, faces }: ThemeFont) =>
  faces.length > 0 ? `"${family}", ${fallback}` : fallback;

const fontFaces = ({ family, faces }: ThemeFont) =>
  faces.map(
    ({ src, weight = 400, style = "normal" }) =>
      `@font-face{font-family:"${family}";src:url("${encodeURI(src)}") format("${src.endsWith(".woff") ? "woff" : "woff2"}");font-weight:${weight};font-style:${style};font-display:swap}`,
  );

/* The custom property each layout setting is read through by the components. */
const layoutProperties: Record<keyof ThemeLayout, `--${string}`> = {
  contentWidth: "--max-content-width",
  wideContentWidth: "--layout-max-content-width",
  spacingMobile: "--layout-default-mobile-spacing",
  spacingDesktop: "--layout-default-desktop-spacing",
};

/**
 * The value types a token is registered with. `*` accepts any value but is
 * not checked by the browser and can't be animated.
 */
export type TokenSyntax = "<color>" | "<length>" | "<time>" | "*";

/** A design token: one custom property the components read. */
export interface ThemeToken {
  property: `--${string}`;
  syntax: TokenSyntax;
  value: string;
}

/**
 * Every design token of a theme, in the order they are rendered. Colours are
 * typed: a scope that overrides one with an invalid value gets the site's
 * colour instead of none. Layout and text values are usually in `rem` or `em`,
 * which an `@property` initial value may not use, so they are untyped.
 */
export const themeTokens = (theme: SiteTheme): ThemeToken[] => [
  ...Object.entries(theme.colors).map(([key, value]): ThemeToken => ({
    property: `--color-${kebab(key)}`,
    syntax: "<color>",
    value,
  })),
  { property: "--typography-sans", syntax: "*", value: fontStack(theme.fonts.sans) },
  { property: "--typography-serif", syntax: "*", value: fontStack(theme.fonts.serif) },
  ...Object.entries(theme.layout).map(([key, value]): ThemeToken => ({
    property: layoutProperties[key as keyof ThemeLayout],
    syntax: "*",
    value,
  })),
  { property: "--text-size", syntax: "*", value: theme.text.size },
  { property: "--text-line-height", syntax: "*", value: theme.text.lineHeight },
  { property: "--surface-radius", syntax: "<length>", value: theme.surface.radius },
  { property: "--surface-radius-large", syntax: "<length>", value: theme.surface.radiusLarge },
  { property: "--surface-shadow", syntax: "*", value: theme.surface.shadow },
  { property: "--motion-duration", syntax: "<time>", value: theme.motion.duration },
];

/*
 * An `@property` initial value must not depend on the element, so a length
 * in `rem`, `em`, `%` or viewport units makes the browser drop the whole rule
 * and the token is left without a default. Those lengths are registered
 * untyped instead, which keeps the default but not the type check.
 */
const absoluteLength = /^(0|-?(\d+(\.\d+)?|\.\d+)(px|cm|mm|q|in|pt|pc))$/i;
const registeredSyntax = ({ syntax, value }: ThemeToken): TokenSyntax =>
  syntax === "<length>" && !absoluteLength.test(value.trim()) ? "*" : syntax;

/*
 * An initial value can't refer to other properties either, as in
 * `var(--font-sans), sans-serif` for a font from next/font. Such a token is
 * not registered at all: it only gets its value on `:root`.
 */
const referencesProperties = /\b(var|env|attr)\(/i;
const registration = (token: ThemeToken) =>
  `@property ${token.property}{syntax:"${registeredSyntax(token)}";inherits:true;initial-value:${token.value}}`;

/**
 * The CSS for a theme: an `@property` rule per design token, with the site's
 * value as its initial value (unless that value reads other properties), the same values on `:root` for browsers without
 * `@property`, and the `@font-face` rules.
 *
 * Any scope can override a token, e.g. `.dark { --color-background: #000 }`.
 * Where nothing overrides it, or a typed token gets a value of the wrong type,
 * it is the site's value.
 */
export const themeToCss = (theme: SiteTheme): string => {
  const tokens = themeTokens(theme);
  return [
    ...tokens.filter(({ value }) => !referencesProperties.test(value)).map(registration),
    `:root{${tokens.map(({ property, value }) => `${property}:${value}`).join(";")}}`,
    ...fontFaces(theme.fonts.sans),
    ...fontFaces(theme.fonts.serif),
  ].join("\n");
};
