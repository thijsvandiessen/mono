import { Link } from "@mono/next-js";
import { now } from "@mono/utils";
import { getTranslations } from "next-intl/server";

import { type PosterConfig, withPosters } from "../concertPoster/index.js";
import { ArrowRight } from "../icons/index.js";
import { upcomingConcerts } from "./concertDates.js";
import { ConcertListPage } from "./concertListPage.jsx";
import { getAllConcerts } from "./getAllConcerts.js";

import styles from "./styles.module.css";

export interface Props {
  /** Where the past concerts are listed; leave out when the site has no archive. */
  archiveUrl?: string;
  /** Draws a poster for concerts without one, when the site has poster settings. */
  siteConfig?: PosterConfig;
}

export const ConcertsPage = async ({ archiveUrl, siteConfig }: Props) => {
  const t = await getTranslations("ConcertsPage");
  const concerts = await withPosters(upcomingConcerts(await getAllConcerts(), now()), siteConfig);

  return (
    <ConcertListPage
      slug="concerten"
      title={t("upcoming")}
      concerts={concerts}
      variant="register"
      emptyMessage={t("noUpcoming")}
      footer={
        archiveUrl && (
          <p className={styles.text}>
            <Link className={styles.archiveLink} href={archiveUrl}>
              {t("archiveLink")}
              <ArrowRight />
            </Link>
          </p>
        )
      }
    />
  );
};
