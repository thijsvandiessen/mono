import { type LoggerOptions, logger as defaultLogger } from "@mono/utils";
import type { CombinedError } from "@urql/core";

import { concertFormatter } from "../formatters/index.js";
import {
  GetConcertPageDocument,
  type GetConcertPageQuery,
  type GetConcertPageQueryVariables,
} from "../generated/graphql.js";
import { client } from "../gqlClient.js";
import type { Concert } from "../types/concert.js";

export const getConcertPage = async (
  { slug }: GetConcertPageQueryVariables,
  { logger = defaultLogger }: LoggerOptions = {},
): Promise<
  | {
      data?: Concert | null;
      error?: CombinedError;
    }
  | {
      data: null;
      error: unknown;
    }
> => {
  try {
    const { data, error } = await client.query<GetConcertPageQuery, GetConcertPageQueryVariables>(
      GetConcertPageDocument,
      { slug },
    );
    return {
      data: data?.concert ? concertFormatter(data.concert) : null,
      error,
    };
  } catch (error) {
    if (error instanceof Error) logger.error(error.message);
    return { data: null, error };
  }
};
