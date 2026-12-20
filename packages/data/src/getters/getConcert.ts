import { type LoggerOptions, logger as defaultLogger } from "@mono/utils";
import type { CombinedError } from "@urql/core";

import { concertFormatter } from "../formatters/index.js";
import {
  GetConcertDocument,
  type GetConcertQuery,
  type GetConcertQueryVariables,
} from "../generated/graphql.js";
import { client } from "../gqlClient.js";
import type { Concert } from "../types/concert.js";

export const getConcert = async (
  { id }: GetConcertQueryVariables,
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
    const { data, error } = await client.query<GetConcertQuery, GetConcertQueryVariables>(
      GetConcertDocument,
      {
        id,
      },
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
