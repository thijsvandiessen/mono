import { Link } from "@mono/next-js";
import { now } from "@mono/utils";
import { getTranslations } from "next-intl/server";

import { ArrowRight } from "../icons/index.js";
import { upcomingConcerts } from "./concertDates.js";
import { ConcertListPage } from "./concertListPage.jsx";
import { getAllConcerts } from "./getAllConcerts.js";

import styles from "./styles.module.scss";

export interface Props {
  /** Where the past concerts are listed; leave out when the site has no archive. */
  archiveUrl?: string;
}

export const ConcertsPage = async ({ archiveUrl }: Props) => {
  const t = await getTranslations("ConcertsPage");
  const concerts = upcomingConcerts(await getAllConcerts(), now());

  return (
    <ConcertListPage
      slug="concerten"
      title={t("upcoming")}
      concerts={concerts}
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
