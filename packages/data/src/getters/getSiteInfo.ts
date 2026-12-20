import { type LoggerOptions, logger as defaultLogger } from "@mono/utils";

import {
  GetSiteInfoDocument,
  type GetSiteInfoQuery,
  type GetSiteInfoQueryVariables,
} from "../generated/graphql.js";
import { client } from "../gqlClient.js";

export const getSiteInfo = async ({ logger = defaultLogger }: LoggerOptions = {}): Promise<{
  data?: GetSiteInfoQuery["_site"] | null;
  error?: unknown;
}> => {
  try {
    const { data, error } = await client.query<GetSiteInfoQuery, GetSiteInfoQueryVariables>(
      GetSiteInfoDocument,
      {},
    );

    return {
      data: data?._site ?? null,
      error,
    };
  } catch (error) {
    if (error instanceof Error) logger.error(error.message);
    return { data: null, error };
  }
};
