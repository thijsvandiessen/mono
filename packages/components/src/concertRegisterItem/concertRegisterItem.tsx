import type { Concert, Location } from "@mono/data";
import { Link } from "@mono/next-js";
import { dateIsInThePast, now as currentTime } from "@mono/utils";
import { useFormatter, useTranslations } from "next-intl";

import { Button } from "../button/index.js";
import { ArrowRight } from "../icons/index.js";
import { OptionalImage } from "../optionalImage/index.js";

import styles from "./styles.module.css";

const ConcertDate = ({ startTime }: Pick<Location, "startTime">) => {
  const t = useTranslations("ConcertListItem");
  const format = useFormatter();

  if (!startTime) return <p className={styles.date}>{t("dateToFollow")}</p>;

  const date = new Date(startTime);
  return (
    <p className={styles.date}>
      <time dateTime={startTime}>
        <span className={styles.day}>{format.dateTime(date, { day: "numeric" })}</span>{" "}
        <span className={styles.month}>
          {format.dateTime(date, { month: "long", year: "numeric" })}
        </span>{" "}
        <span className={styles.time}>
          {format.dateTime(date, { weekday: "long" })},{" "}
          {format.dateTime(date, { hour: "numeric", minute: "numeric" })}
        </span>
      </time>
    </p>
  );
};

const Tickets = ({ location, now }: { location: Location; now: Date }) => {
  const t = useTranslations("ConcertListItem");

  if (location.startTime && dateIsInThePast(location.startTime, now)) {
    return <p className={styles.status}>{t("concertPast")}</p>;
  }
  if (!location.ticketLink) return <p className={styles.status}>{t("ticketsSoon")}</p>;
  return (
    <Button
      className={styles.tickets}
      href={location.ticketLink}
      target="_blank"
      rel="noopener noreferrer"
      rightIcon={<ArrowRight />}
    >
      {t("buyTickets")}
    </Button>
  );
};

export interface Props {
  data: Concert;
  /** The current time, to tell played dates apart. Defaults to the clock. */
  now?: Date;
}

/** A concert in the agenda: a large date, where it is played, its tickets and a small poster. */
export const ConcertRegisterItem = ({ data, now = currentTime() }: Props) => {
  const t = useTranslations("ConcertListItem");
  const locations = data.locations.filter(({ id }) => id !== "");

  return (
    <article className={styles.root}>
      <div className={styles.content}>
        <h3 className={styles.title}>
          <Link href={data.url}>{data.title}</Link>
        </h3>
        {locations.map((location) => (
          <div key={`${location.id}-${location.startTime}`} className={styles.performance}>
            <ConcertDate startTime={location.startTime} />
            <div className={styles.details}>
              {location.title && <p className={styles.venue}>{location.title}</p>}
              <Tickets location={location} now={now} />
            </div>
          </div>
        ))}
        <p className={styles.more}>
          {/* The title tells screen reader users which concert each of these links is about. */}
          <Link
            className={styles.moreLink}
            href={data.url}
            aria-label={`${t("viewConcert")}: ${data.title}`}
          >
            {t("viewConcert")}
            <ArrowRight />
          </Link>
        </p>
      </div>
      {data.image?.url && (
        <OptionalImage
          containerClassName={styles.poster}
          className={styles.image}
          src={data.image.url}
          alt={data.image.description}
          width={data.image.width ?? 100}
          height={data.image.height ?? 100}
          unoptimized={data.image.unoptimized}
        />
      )}
    </article>
  );
};
