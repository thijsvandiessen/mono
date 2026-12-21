import { slugFormatter, type LoggerOptions, logger as defaultLogger } from "@mono/utils";

import { type MetadataFallback, metadataFormatter } from "../formatters/index.js";
import {
  GetConcertSeoDocument,
  type GetConcertSeoQuery,
  type GetConcertSeoQueryVariables,
} from "../generated/graphql.js";
import { client } from "../gqlClient.js";
import { getSiteMetadata } from "./getSiteMetadata.js";

interface Props extends GetConcertSeoQueryVariables {
  /** Description and image to use when the concert has no SEO fields filled in. */
  fallback?: MetadataFallback;
}

export const getConcertPageSeo = async (
  { slug, fallback }: Props,
  { logger = defaultLogger }: LoggerOptions = {},
) => {
  const { metadata } = await getSiteMetadata({ logger });
  const path = slugFormatter({ slug, prefix: "/concerten" });

  try {
    const { data, error } = await client.query<GetConcertSeoQuery, GetConcertSeoQueryVariables>(
      GetConcertSeoDocument,
      { slug },
    );

    return {
      data: metadataFormatter(data?.concert ?? undefined, metadata, path, fallback),
      error,
    };
  } catch (error) {
    if (error instanceof Error) logger.error(error.message);
    return { data: metadataFormatter(undefined, metadata, path, fallback), error };
  }
};
