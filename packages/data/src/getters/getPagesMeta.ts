import { type LoggerOptions, logger as defaultLogger } from "@mono/utils";

import {
  GetPagesMetaDocument,
  type GetPagesMetaQuery,
  type GetPagesMetaQueryVariables,
} from "../generated/graphql.js";
import { client } from "../gqlClient.js";

export const getPagesMeta = async ({ logger = defaultLogger }: LoggerOptions = {}): Promise<{
  data: GetPagesMetaQuery["_allPagesMeta"] | null | undefined;
  error?: unknown;
}> => {
  try {
    const { data, error } = await client.query<GetPagesMetaQuery, GetPagesMetaQueryVariables>(
      GetPagesMetaDocument,
      {},
    );

    return {
      data: data?._allPagesMeta ?? null,
      error,
    };
  } catch (error) {
    if (error instanceof Error) logger.error(error.message);
    return { data: null, error };
  }
};
