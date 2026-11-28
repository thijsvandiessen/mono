import type { CombinedError } from "@urql/core";

import { formatSiteMetadata } from "../formatters/index.js";
import {
  GetSiteMetadataDocument,
  type GetSiteMetadataQuery,
  type GetSiteMetadataQueryVariables,
} from "../generated/graphql.js";
import { client } from "../index.js";

export const getSiteMetadata = async (): Promise<{
  metadata: ReturnType<typeof formatSiteMetadata>;
  error?: unknown | CombinedError;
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
    if (error instanceof Error) console.log(error.message);
    return { metadata: formatSiteMetadata(), error };
  }
};
