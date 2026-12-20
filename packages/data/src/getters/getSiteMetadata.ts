import { type LoggerOptions, logger as defaultLogger } from "@mono/utils";

import { formatSiteMetadata } from "../formatters/index.js";
import {
  GetSiteMetadataDocument,
  type GetSiteMetadataQuery,
  type GetSiteMetadataQueryVariables,
} from "../generated/graphql.js";
import { client } from "../gqlClient.js";

export const getSiteMetadata = async ({ logger = defaultLogger }: LoggerOptions = {}): Promise<{
  metadata: ReturnType<typeof formatSiteMetadata>;
  error?: unknown;
}> => {
  try {
    const { data, error } = await client.query<GetSiteMetadataQuery, GetSiteMetadataQueryVariables>(
      GetSiteMetadataDocument,
      {},
    );

    return {
      metadata: formatSiteMetadata(data?.general),
      error,
    };
  } catch (error) {
    if (error instanceof Error) logger.error(error.message);
    return { metadata: formatSiteMetadata(), error };
  }
};
