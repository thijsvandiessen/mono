import type { ConcertLinkFragment, PageLinkFragment } from "@mono/data";
import { Link } from "@mono/next-js";
import { type LoggerOptions, logger as defaultLogger, slugFormatter } from "@mono/utils";
import type { CdaStructuredTextRecord } from "datocms-structured-text-utils";
import { type RenderRecordLinkContext } from "react-datocms/structured-text";

import { isOfType } from "./isOfType.js";

export const renderLinkToRecord = (
  { record, children }: RenderRecordLinkContext<CdaStructuredTextRecord>,
  { logger = defaultLogger }: LoggerOptions = {},
) => {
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

  logger.error("renderLinkToRecord: Unknown record type", record);

  return null;
};
