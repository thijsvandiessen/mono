import {
  type Concert,
  type Location,
  getConcertPage,
  getConcertPageSeo,
  getSiteMetadata,
} from "@mono/data";
import { now as currentTime } from "@mono/utils";
import { getFormatter, getTranslations } from "next-intl/server";

import { type PosterConfig, withPoster } from "../concertPoster/index.js";

/**
 * The date a concert is best described by: the next one still to come, or the
 * last one played when every date has passed.
 */
export const featuredLocation = (concert: Concert, now: Date): Location | undefined => {
  const dated = concert.locations
    .filter((location) => location.startTime && !Number.isNaN(Date.parse(location.startTime)))
    .toSorted((a, b) => Date.parse(a.startTime ?? "") - Date.parse(b.startTime ?? ""));

  return (
    dated.find((location) => Date.parse(location.startTime ?? "") > now.getTime()) ?? dated.at(-1)
  );
};

/** A search snippet for a concert: what is played, by whom, when and where. */
export const getConcertDescription = async (
  concert: Concert,
  performer: string,
  now: Date,
): Promise<string | undefined> => {
  const location = featuredLocation(concert, now);
  if (!location?.startTime) return;

  const t = await getTranslations("ConcertSeo");
  const format = await getFormatter();
  const startTime = new Date(location.startTime);
  const isUpcoming = startTime > now;

  const values = {
    title: concert.title,
    performer,
    date: format.dateTime(startTime, {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "numeric",
      minute: "numeric",
    }),
    venue: location.title || location.address || "none",
  };

  const sentence = isUpcoming ? t("upcoming", values) : t("past", values);
  return isUpcoming && location.ticketLink ? `${sentence} ${t("tickets")}` : sentence;
};

/**
 * Metadata for a concert page. SEO fields filled in the CMS win; otherwise the
 * description is generated from the concert and the poster is the social image.
 */
export const getConcertMetadata = async ({
  slug,
  locale,
  siteConfig = {},
}: {
  slug: string;
  /** Draws a poster for a concert without one, when the site has poster settings. */
  siteConfig?: PosterConfig;
  /** `og:locale` when the CMS sets none. Defaults to the site's content language. */
  locale?: string;
}) => {
  const [{ data }, { data: metadata }] = await Promise.all([
    getConcertPage({ slug }),
    getSiteMetadata(),
  ]);

  const concert = data ? await withPoster(data, siteConfig) : undefined;
  const description = concert
    ? await getConcertDescription(concert, metadata.title, currentTime())
    : undefined;
  const image = concert?.image?.url
    ? { url: concert.image.url, width: concert.image.width, height: concert.image.height }
    : undefined;

  const seo = await getConcertPageSeo({ slug, fallback: { description, image, locale } });
  return seo.data;
};
