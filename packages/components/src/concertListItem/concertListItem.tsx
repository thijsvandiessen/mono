import type { Concert } from "@mono/data";
import { Link } from "@mono/next-js";
import { dateIsInThePast, formatDate, now as currentTime } from "@mono/utils";
import classNames from "classnames";
import { useLocale, useTimeZone, useTranslations } from "next-intl";

import { ArrowRight } from "../icons/index.js";
import { OptionalImage } from "../optionalImage/index.js";

import styles from "./styles.module.css";

export interface Props {
  data: Concert;
  size?: "small" | "large";
  isLast?: boolean;
  showLink?: boolean;
  showImage?: boolean;
  showProgram?: boolean;
  title?: string;
  /** The current time, to tell played dates apart. Defaults to the clock. */
  now?: Date;
}

export const ConcertListItem = ({
  data,
  size = "small",
  isLast,
  showLink = true,
  showImage = true,
  title,
  now = currentTime(),
}: Props) => {
  const t = useTranslations("ConcertListItem");
  const locale = useLocale();
  const timeZone = useTimeZone();
  return (
    <div
      className={classNames(styles.root, {
        [`${styles.large}`]: size === "large",
        [`${styles.isLast}`]: isLast,
        [`${styles.hasTitle}`]: title,
        [`${styles.oneLocation}`]: data.locations?.length === 1,
      })}
    >
      <h2
        className={classNames(styles.title, {
          h3: size === "small",
          h2: size === "large",
        })}
      >
        {title && <span className="h2">{title}</span>}
        {showLink && (
          <span>
            <Link href={data.url}>{data.title}</Link>
          </span>
        )}
      </h2>
      <div className={styles.content}>
        {data.locations.length > 0 && (
          <ul className={styles.locations}>
            {data.locations.map((item) => {
              if (item.id === "") return null;

              const concertPast = item.startTime ? dateIsInThePast(item.startTime, now) : false;
              /*
               * The concert is planned, but this date is not known yet. The concert
               * lists leave out location items whose date never came.
               */
              const startTime = item.startTime
                ? formatDate(item.startTime, { locale, timeZone, showYear: concertPast })
                : t("dateToFollow");
              const itemTitle = item.title || startTime;

              const hash = JSON.stringify(item);
              return (
                <li key={hash} className={styles.location}>
                  <h3
                    className={classNames(styles.locationTitle, {
                      h5: size === "small",
                      h3: size === "large",
                    })}
                  >
                    {itemTitle}
                  </h3>
                  {item.title && startTime && (
                    <p className={classNames(styles.locationSubtitle)}>{startTime}</p>
                  )}
                  <p
                    className={classNames(styles.locationLinkContainer, {
                      "text-small": size === "small" || !item.ticketLink,
                    })}
                  >
                    {concertPast ? (
                      t("concertPast")
                    ) : item.ticketLink ? (
                      <Link
                        className={styles.locationLink}
                        href={item.ticketLink}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <span>{t("buyTickets")}</span>
                        <ArrowRight className={styles.locationLinkIcon} />
                      </Link>
                    ) : (
                      t("ticketsSoon")
                    )}
                  </p>
                </li>
              );
            })}

            {showLink && (
              <li className={styles.concertUrlContainer}>
                <Link
                  className={classNames(styles.concertLink, {
                    "text-small": size === "small",
                  })}
                  href={data.url}
                >
                  {t("viewConcert")}
                  <ArrowRight />
                </Link>
              </li>
            )}
          </ul>
        )}

        {showImage && data.image?.url && (
          <OptionalImage
            containerClassName={classNames(styles.imageContainer)}
            className={classNames(styles.image)}
            src={data.image.url}
            alt={data.image.description}
            width={data.image.width ?? 100}
            height={data.image.height ?? 100}
            unoptimized={data.image.unoptimized}
          />
        )}
      </div>
    </div>
  );
};
