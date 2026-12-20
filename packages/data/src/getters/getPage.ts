import { type LoggerOptions, logger as defaultLogger } from "@mono/utils";
import type { CombinedError } from "@urql/core";

import {
  GetPageDocument,
  type GetPageQuery,
  type GetPageQueryVariables,
} from "../generated/graphql.js";
import { client } from "../gqlClient.js";

export const getPage = async (
  { slug }: GetPageQueryVariables,
  { logger = defaultLogger }: LoggerOptions = {},
): Promise<
  | {
      data: GetPageQuery["page"];
      error?: CombinedError;
    }
  | {
      data: null;
      error: unknown;
    }
> => {
  try {
    const { data, error } = await client.query<GetPageQuery, GetPageQueryVariables>(
      GetPageDocument,
      { slug },
    );
    return {
      data: data?.page ?? null,
      error,
    };
  } catch (error) {
    if (error instanceof Error) logger.error(error.message);
    return { data: null, error };
  }
};
