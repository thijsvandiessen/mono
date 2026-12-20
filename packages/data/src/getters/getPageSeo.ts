import { type LoggerOptions, logger as defaultLogger } from "@mono/utils";

import { type MetadataFallback, metadataFormatter } from "../formatters/index.js";
import {
  GetPageSeoDocument,
  type GetPageSeoQuery,
  type GetPageSeoQueryVariables,
} from "../generated/graphql.js";
import { client } from "../gqlClient.js";
import { getSiteMetadata } from "./getSiteMetadata.js";

interface Props extends GetPageSeoQueryVariables {
  /** Description, image and locale to use when the page has no SEO fields filled in. */
  fallback?: MetadataFallback;
}

export const getPageSeo = async (
  { slug, fallback }: Props,
  { logger = defaultLogger }: LoggerOptions = {},
) => {
  const { metadata } = await getSiteMetadata({ logger });

  try {
    const { data, error } = await client.query<GetPageSeoQuery, GetPageSeoQueryVariables>(
      GetPageSeoDocument,
      { slug },
    );

    return {
      data: metadataFormatter(data?.page ?? undefined, metadata, slug, fallback),
      error,
    };
  } catch (error) {
    if (error instanceof Error) logger.error(error.message);
    return { data: metadataFormatter(undefined, metadata, slug, fallback), error };
  }
};
