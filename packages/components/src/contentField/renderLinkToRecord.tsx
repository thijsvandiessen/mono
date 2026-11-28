import type { ConcertLinkFragment, PageLinkFragment } from "@mono/data";
import { Link } from "@mono/next-js";
import { slugFormatter } from "@mono/utils";
import type { CdaStructuredTextRecord } from "datocms-structured-text-utils";
import { type RenderRecordLinkContext } from "react-datocms/structured-text";

import { isOfType } from "./isOfType.js";

export const renderLinkToRecord = ({
  record,
  children,
}: RenderRecordLinkContext<CdaStructuredTextRecord>) => {
  if (isOfType<PageLinkFragment>(record, "PageRecord")) {
    if (!record.slug) return null;
    return <Link href={slugFormatter({ slug: record.slug })}>{children}</Link>;
  }
  if (isOfType<ConcertLinkFragment>(record, "ConcertRecord")) {
    if (!record.slug) return null;
    return (
      <Link
        href={slugFormatter({
          slug: record.slug,
          prefix: "/concerten",
        })}
      >
        {children}
      </Link>
    );
  }

  console.error("renderLinkToRecord: Unknown record type", record);

  return null;
};
