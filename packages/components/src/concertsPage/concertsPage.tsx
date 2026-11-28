import { ArrowRight } from "../icons/index.js";
import { ConcertListPage } from "./concertListPage.jsx";
import { Link } from "@mono/next-js";
import { getAllConcerts } from "./getAllConcerts.js";
import { getTranslations } from "next-intl/server";
import styles from "./styles.module.scss";
import { upcomingConcerts } from "./concertDates.js";

export interface Props {
  /** Where the past concerts are listed; leave out when the site has no archive. */
  archiveUrl?: string;
}

export const ConcertsPage = async ({ archiveUrl }: Props) => {
  const t = await getTranslations("ConcertsPage");
  const concerts = upcomingConcerts(await getAllConcerts());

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
