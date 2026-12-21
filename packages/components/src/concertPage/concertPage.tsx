import { getConcertPage, getSiteMetadata } from "@mono/data";
import { Image, notFound } from "@mono/next-js";
import { now } from "@mono/utils";
import classNames from "classnames";
import { getTranslations } from "next-intl/server";

import { ConcertListItem } from "../concertListItem/index.js";
import { concertsWithDateToFollow, withoutUnknownDates } from "../concertsPage/concertDates.js";
import { getAllConcerts } from "../concertsPage/getAllConcerts.js";
import { LocationDetail } from "../locationDetail/index.js";
import { PageContent } from "../pageContent/index.js";
import { getConcertDescription } from "./concertSeo.js";
import { ConcertStructuredData } from "./concertStructuredData.jsx";

import styles from "./styles.module.scss";

export interface Props {
  slug: string;
}

export const ConcertPage = async ({ slug }: Props) => {
  const [{ data: concert }, { data: metadata }, allConcerts] = await Promise.all([
    getConcertPage({ slug }),
    getSiteMetadata(),
    getAllConcerts(),
  ]);
  const t = await getTranslations("ConcertPage");
  if (!concert) return notFound();
  const currentTime = now();
  /* Show a location item without a date only while its date is still to follow. */
  const data = concertsWithDateToFollow(allConcerts, currentTime).has(concert.id)
    ? concert
    : withoutUnknownDates(concert);
  const description = await getConcertDescription(data, metadata.title, currentTime);

  return (
    <article className={styles.root}>
      <ConcertStructuredData concert={data} description={description} siteMetadata={metadata} />
      <header className={classNames(styles.header)}>
        <h1 className={classNames(styles.headerTitle)}>{data.title}</h1>
      </header>
      <div
        className={classNames(styles.container, {
          [`${styles.noGrid}`]: !data.image?.url,
        })}
      >
        <aside className={styles.sidebar}>
          <div className={styles.sidebarContent}>
            {data.image?.url && (
              <div className={classNames(styles.imageContainer)}>
                <Image
                  className={classNames(styles.image)}
                  src={data.image.url}
                  alt={data.image.description}
                  width={data.image.width ?? 100}
                  height={data.image.height ?? 100}
                  loading="eager"
                />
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
