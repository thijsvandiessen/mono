import { type LoggerOptions, logger as defaultLogger } from "@mono/utils";

import { type MetadataFallback, metadataFormatter } from "../formatters/index.js";
import { GetPageSeoDocument, type GetPageSeoQueryVariables } from "../generated/graphql.js";
import { getSiteMetadata } from "./getSiteMetadata.js";
import { type QueryResult, runQuery } from "./runQuery.js";

interface Props extends GetPageSeoQueryVariables {
  /** Description, image and locale to use when the page has no SEO fields filled in. */
  fallback?: MetadataFallback;
}

export const getPageSeo = async (
  { slug, fallback }: Props,
  { logger = defaultLogger }: LoggerOptions = {},
): Promise<QueryResult<ReturnType<typeof metadataFormatter>>> => {
  const { data: metadata } = await getSiteMetadata({ logger });

  return runQuery(
    GetPageSeoDocument,
    { slug },
    {
      format: (data) => metadataFormatter(data?.page ?? undefined, metadata, slug, fallback),
      fallback: metadataFormatter(undefined, metadata, slug, fallback),
      logger,
    },
  );
};
