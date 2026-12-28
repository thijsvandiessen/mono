import { now } from "@mono/utils";
import { getTranslations } from "next-intl/server";

import { type PosterConfig, withPosters } from "../concertPoster/index.js";
import { pastConcerts } from "../concertsPage/concertDates.js";
import { ConcertListPage } from "../concertsPage/concertListPage.jsx";
import { getAllConcerts } from "../concertsPage/getAllConcerts.js";

export interface Props {
  /** Slug of the CMS page for the archive. */
  slug: string;
  /** Draws a poster for concerts without one, when the site has poster settings. */
  siteConfig?: PosterConfig;
}

export const ConcertArchivePage = async ({ slug, siteConfig }: Props) => {
  const t = await getTranslations("ConcertArchivePage");
  const concerts = await withPosters(pastConcerts(await getAllConcerts(), now()), siteConfig);

  return (
    <ConcertListPage slug={slug} title={t("past")} concerts={concerts} emptyMessage={t("noPast")} />
  );
};
