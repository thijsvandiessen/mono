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
}

/**
 * What a site sets. Colours and fonts are the brand, so every site sets all of
 * them: the package has no brand of its own. Layout and text are structural
 * and default to `defaultLayout` and `defaultText`.
 */
export interface SiteThemeInput {
  colors: ThemeColors;
  fonts: {
    sans: ThemeFontInput;
    serif: ThemeFontInput;
  };
  layout?: Partial<ThemeLayout>;
  text?: Partial<ThemeText>;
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

const resolveFont = ({ faces = [], ...font }: ThemeFontInput): ThemeFont => ({ ...font, faces });

export const resolveTheme = (input: SiteThemeInput): SiteTheme => {
  const theme: SiteTheme = {
    colors: { ...input.colors },
    fonts: { sans: resolveFont(input.fonts.sans), serif: resolveFont(input.fonts.serif) },
    layout: { ...defaultLayout, ...input.layout },
    text: { ...defaultText, ...input.text },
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
    ...Object.entries(theme.text).map(([key, value]): [string, string] => [`text.${key}`, value]),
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
const layoutProperties: Record<keyof ThemeLayout, string> = {
  contentWidth: "--max-content-width",
  wideContentWidth: "--layout-max-content-width",
  spacingMobile: "--layout-default-mobile-spacing",
  spacingDesktop: "--layout-default-desktop-spacing",
};

/**
 * The CSS for a theme: the `--color-*`, `--typography-*`, layout and `--text-*`
 * custom properties on `:root`, plus `@font-face` rules.
 */
export const themeToCss = (theme: SiteTheme): string => {
  const declarations = [
    ...Object.entries(theme.colors).map(([key, value]) => `--color-${kebab(key)}:${value}`),
    `--typography-sans:${fontStack(theme.fonts.sans)}`,
    `--typography-serif:${fontStack(theme.fonts.serif)}`,
    ...Object.entries(theme.layout).map(
      ([key, value]) => `${layoutProperties[key as keyof ThemeLayout]}:${value}`,
    ),
    `--text-size:${theme.text.size}`,
    `--text-line-height:${theme.text.lineHeight}`,
  ];
  return [
    `:root{${declarations.join(";")}}`,
    ...fontFaces(theme.fonts.sans),
    ...fontFaces(theme.fonts.serif),
  ].join("\n");
};
