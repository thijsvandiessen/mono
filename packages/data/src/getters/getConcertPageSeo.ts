import { type LoggerOptions, logger as defaultLogger, slugFormatter } from "@mono/utils";

import { type MetadataFallback, metadataFormatter } from "../formatters/index.js";
import { GetConcertSeoDocument, type GetConcertSeoQueryVariables } from "../generated/graphql.js";
import { getSiteMetadata } from "./getSiteMetadata.js";
import { type QueryResult, runQuery } from "./runQuery.js";

interface Props extends GetConcertSeoQueryVariables {
  /** Description and image to use when the concert has no SEO fields filled in. */
  fallback?: MetadataFallback;
}

export const getConcertPageSeo = async (
  { slug, fallback }: Props,
  { logger = defaultLogger }: LoggerOptions = {},
): Promise<QueryResult<ReturnType<typeof metadataFormatter>>> => {
  const { data: metadata } = await getSiteMetadata({ logger });
  const path = slugFormatter({ slug, prefix: "/concerten" });

  return runQuery(
    GetConcertSeoDocument,
    { slug },
    {
      format: (data) => metadataFormatter(data?.concert ?? undefined, metadata, path, fallback),
      fallback: metadataFormatter(undefined, metadata, path, fallback),
      logger,
    },
  );
};
