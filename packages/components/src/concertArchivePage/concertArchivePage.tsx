import { now } from "@mono/utils";
import { getTranslations } from "next-intl/server";

import { pastConcerts } from "../concertsPage/concertDates.js";
import { ConcertListPage } from "../concertsPage/concertListPage.jsx";
import { getAllConcerts } from "../concertsPage/getAllConcerts.js";

export interface Props {
  /** Slug of the CMS page for the archive. */
  slug: string;
}

export const ConcertArchivePage = async ({ slug }: Props) => {
  const t = await getTranslations("ConcertArchivePage");
  const concerts = pastConcerts(await getAllConcerts(), now());

  return (
    <ConcertListPage slug={slug} title={t("past")} concerts={concerts} emptyMessage={t("noPast")} />
  );
};
