import type { Concert, Location } from "@mono/data";
import type { Season, SiteConfig, SitePoster } from "@mono/site-config";
import { getFormatter, getTimeZone, getTranslations } from "next-intl/server";

import { type PosterSpec, createRandom, posterHeight, posterWidth } from "./drawPoster.js";
import { moonPhase } from "./moonPhase.js";

/** The part of the site config a poster is made from. */
export type PosterConfig = Pick<SiteConfig, "poster">;

/** More dates than this don't fit in the white box. */
const maxDates = 4;
/** From this many dates on, there is only room for the dates themselves. */
const maxDatesWithVenue = 2;

/** The season of the year on the northern hemisphere, by whole months. */
export const seasonOf = (date: Date, timeZone: string): Season => {
  const month = Number(new Intl.DateTimeFormat("en", { month: "numeric", timeZone }).format(date));
  if (month <= 2 || month === 12) return "winter";
  if (month <= 5) return "spring";
  return month <= 8 ? "summer" : "autumn";
};

const seasons: Season[] = ["winter", "spring", "summer", "autumn"];

/**
 * The season and moon of a concert without a date. The title can tell the
 * season; the rest is picked by the seed, so such posters differ from each other.
 */
export const undatedLook = (
  title: string,
  seed: string,
  seasonWords: SitePoster["seasonWords"] = {},
): { season: Season; phase: number } => {
  const random = createRandom(`${seed}-look`);
  const picked = seasons[Math.floor(random() * seasons.length)] ?? "winter";
  const named = seasons.find((season) =>
    seasonWords[season]?.some((word) => title.toLowerCase().includes(word)),
  );
  // Not too close to a new moon, which would leave nothing to see.
  return { season: named ?? picked, phase: 0.15 + random() * 0.7 };
};

const venueOf = ({ title, address }: Location) =>
  [...new Set([title, address])].filter(Boolean).join(", ") || undefined;

/** What to draw for a concert, or nothing when the site has no poster settings. */
export const getPosterSpec = async (
  concert: Concert,
  { poster }: PosterConfig,
): Promise<PosterSpec | undefined> => {
  if (!poster) return;

  const [t, format, timeZone] = await Promise.all([
    getTranslations("ConcertPoster"),
    getFormatter(),
    getTimeZone(),
  ]);

  const dated = concert.locations
    .flatMap((location) => {
      const start = new Date(location.startTime ?? "");
      return Number.isNaN(start.getTime()) ? [] : [{ start, venue: venueOf(location) }];
    })
    .toSorted((a, b) => a.start.getTime() - b.start.getTime());
  const first = dated[0]?.start;
  const { season, phase } = first
    ? { season: seasonOf(first, timeZone), phase: moonPhase(first) }
    : undatedLook(concert.title, concert.url, poster.seasonWords);

  return {
    kicker: poster.kicker,
    brand: poster.brand,
    title: concert.title,
    dates: dated.slice(0, maxDates).map(({ start, venue }) => ({
      date: t("date", {
        date: format.dateTime(start, {
          weekday: "long",
          day: "numeric",
          month: "long",
          year: "numeric",
        }),
        time: format.dateTime(start, { hour: "numeric", minute: "numeric" }),
      }),
      ...(venue && dated.length <= maxDatesWithVenue ? { venue } : {}),
    })),
    palette: poster.palettes[season],
    phase,
    seed: concert.url,
  };
};

/**
 * Gives a concert without a poster the generated one, served by the site's
 * `concerten/[slug]/poster` route.
 */
export const withPoster = async (concert: Concert, { poster }: PosterConfig): Promise<Concert> => {
  if (concert.image?.url || !poster) return concert;
  const t = await getTranslations("ConcertPoster");
  return {
    ...concert,
    image: {
      id: `${concert.id}-poster`,
      title: concert.title,
      description: t("alt", { title: concert.title }),
      url: `${concert.url}/poster`,
      width: posterWidth,
      height: posterHeight,
      // Vercel's image optimizer refuses images that a route draws, with a 400.
      unoptimized: true,
    },
  };
};

/** `withPoster` for a list of concerts. */
export const withPosters = (concerts: Concert[], siteConfig: PosterConfig = {}) =>
  Promise.all(concerts.map((concert) => withPoster(concert, siteConfig)));
