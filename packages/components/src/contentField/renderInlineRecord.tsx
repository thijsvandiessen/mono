import type { ConcertLinkFragment, PageLinkFragment } from "@mono/data";
import { Link } from "@mono/next-js";
import { slugFormatter } from "@mono/utils";
import type { CdaStructuredTextRecord } from "datocms-structured-text-utils";
import type { RenderInlineRecordContext } from "react-datocms/structured-text";

import { isOfType } from "./isOfType.js";

export const renderInlineRecord = ({
  record,
}: RenderInlineRecordContext<CdaStructuredTextRecord | PageLinkFragment | ConcertLinkFragment>) => {
  if (isOfType<PageLinkFragment>(record, "PageRecord")) {
    if (!record.slug) return null;
    return <Link href={slugFormatter({ slug: record.slug })}>{record.title}</Link>;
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
        {record.title}
      </Link>
    );
  }
  console.error("renderInlineRecord: Unknown record type", record);
  return null;
};
