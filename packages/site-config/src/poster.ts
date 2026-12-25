import { parseColor } from "./contrast.js";

export type Season = "winter" | "spring" | "summer" | "autumn";

/** Colours of a generated poster, in a format `parseColor` can read. */
export interface PosterPalette {
  /** Under the four blurred colour fields. */
  background: string;
  /** Blurred colour fields: top left, top right, bottom left, bottom right. */
  glows: [string, string, string, string];
  /** The brand name. */
  brand: string;
  /** The concert title and the smaller texts. */
  text: string;
  /** The lit part of the moon and its strings. */
  moon: string;
  /** The date, on white. */
  accent: string;
  /** The venue, on white. */
  ink: string;
}

/** How to draw a poster for a concert that has none in the CMS. */
export interface SitePoster {
  /** Small line above the brand name. */
  kicker: string;
  /** The brand name, one entry per line. */
  brand: string[];
  /** The season of the concert decides the palette. */
  palettes: Record<Season, PosterPalette>;
  /** Words in a title that tell the season of a concert without a date, in lower case. */
  seasonWords?: Partial<Record<Season, string[]>>;
}

/** Throws on a colour the poster can't draw, so a typo stops the build. */
export const resolvePoster = (poster: SitePoster): SitePoster => {
  for (const { glows, ...colors } of Object.values(poster.palettes)) {
    [...glows, ...Object.values(colors)].forEach(parseColor);
  }
  return poster;
};
