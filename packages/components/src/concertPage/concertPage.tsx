import { getConcertPage, getSiteMetadata } from "@mono/data";
import { Image, notFound } from "@mono/next-js";
import { now } from "@mono/utils";
import classNames from "classnames";
import { getTranslations } from "next-intl/server";

import { ConcertListItem } from "../concertListItem/index.js";
import {
  LivePoster,
  type PosterConfig,
  getPosterSpec,
  withPoster,
} from "../concertPoster/index.js";
import { concertsWithDateToFollow, withoutUnknownDates } from "../concertsPage/concertDates.js";
import { getAllConcerts } from "../concertsPage/getAllConcerts.js";
import { LocationDetail } from "../locationDetail/index.js";
import { PageContent } from "../pageContent/index.js";
import { getConcertDescription } from "./concertSeo.js";
import { ConcertStructuredData } from "./concertStructuredData.jsx";

import styles from "./styles.module.css";

export interface Props {
  slug: string;
  /** Draws a poster for a concert without one, when the site has poster settings. */
  siteConfig?: PosterConfig;
}

export const ConcertPage = async ({ slug, siteConfig }: Props) => {
  const [{ data: concert, error }, { data: metadata }, allConcerts] = await Promise.all([
    getConcertPage({ slug }),
    getSiteMetadata(),
    getAllConcerts(),
  ]);
  const t = await getTranslations("ConcertPage");
  // Not a 404 when the CMS can't be reached: Next.js would cache it over the last good page.
  if (!concert && error) throw new Error(`Loading concert ${slug} failed`, { cause: error });
  if (!concert) return notFound();
  const currentTime = now();
  /* Show a location item without a date only while its date is still to follow. */
  const visible = concertsWithDateToFollow(allConcerts, currentTime).has(concert.id)
    ? concert
    : withoutUnknownDates(concert);
  const posterSpec =
    siteConfig && !visible.image?.url ? await getPosterSpec(visible, siteConfig) : undefined;
  const data = posterSpec && siteConfig ? await withPoster(visible, siteConfig) : visible;
  const description = await getConcertDescription(data, metadata.title, currentTime);

  const image = data.image?.url && (
    <Image
      className={classNames(styles.image)}
      src={data.image.url}
      alt={data.image.description}
      width={data.image.width ?? 100}
      height={data.image.height ?? 100}
      unoptimized={data.image.unoptimized}
      loading="eager"
    />
  );

  return (
    <article className={styles.root}>
      <ConcertStructuredData concert={data} description={description} siteMetadata={metadata} />
      <header className={classNames(styles.header)}>
        <h1 className={classNames(styles.headerTitle)}>{data.title}</h1>
      </header>
      <div
        className={classNames(styles.container, {
          [`${styles.noGrid}`]: !data.image?.url,
          // Without an agenda beside it, the poster goes above the text.
          [`${styles.centered}`]: data.image?.url && data.locations.length === 0,
        })}
      >
        <aside className={styles.sidebar}>
          <div className={styles.sidebarContent}>
            {image && (
              <div className={classNames(styles.imageContainer)}>
                {posterSpec ? (
                  <LivePoster key={posterSpec.seed} spec={posterSpec}>
                    {image}
                  </LivePoster>
                ) : (
                  image
                )}
              </div>
            )}
          </div>
        </aside>
        <div className={styles.content}>
          {data.locations.length > 0 && (
            <div className={styles.concertListItem}>
              <ConcertListItem
                data={data}
                size="large"
                isLast={true}
                title={data.locations.some((item) => item.id) ? t("agenda") : undefined}
                showLink={false}
                showImage={false}
                showProgram={false}
                now={currentTime}
              />
            </div>
          )}

          <PageContent pageTitle={data.title} items={data.content} />
        </div>
      </div>
      <div className={styles.locations}>
        {/* The agenda above lists every date, so show each venue only once here. */}
        {data.locations.map((location, index) => {
          if (!location?.id) return null;
          if (data.locations.findIndex((item) => item.id === location.id) !== index) return null;
          return (
            <LocationDetail key={location.id} id={location.id} startTime={location.startTime} />
          );
        })}
      </div>
    </article>
  );
};
