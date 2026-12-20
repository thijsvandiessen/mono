import { type LoggerOptions, logger as defaultLogger } from "@mono/utils";
import type { CombinedError } from "@urql/core";

import { concertUrlFormatter } from "../formatters/index.js";
import {
  ConcertModelOrderBy,
  GetConcertsUrlsDocument,
  type GetConcertsUrlsQuery,
  type GetConcertsUrlsQueryVariables,
} from "../generated/graphql.js";
import { client } from "../gqlClient.js";
import type { PageLink } from "../types/pageLink.js";

interface Props extends GetConcertsUrlsQueryVariables {
  skip: number;
  first: number;
}

export const getConcertUrls = async (
  { skip, first, order = ConcertModelOrderBy.PositionAsc }: Props,
  { logger = defaultLogger }: LoggerOptions = {},
): Promise<
  | {
      data: PageLink[];
      error?: CombinedError;
    }
  | {
      data: null;
      error: unknown;
    }
> => {
  try {
    const { data, error } = await client.query<GetConcertsUrlsQuery, GetConcertsUrlsQueryVariables>(
      GetConcertsUrlsDocument,
      {
        skip,
        first,
        order,
      },
    );

    return {
      data: data?.allConcerts.length ? concertUrlFormatter(data.allConcerts, "/concerten") : [],
      error,
    };
  } catch (error) {
    if (error instanceof Error) logger.error(error.message);
    return { data: null, error };
  }
};
