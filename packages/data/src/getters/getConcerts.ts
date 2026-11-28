import {
  ConcertModelOrderBy,
  GetConcertsDocument,
  type GetConcertsQuery,
  type GetConcertsQueryVariables,
} from "../generated/graphql.js";
import type { Concert } from "../types/concert.js";
import { client } from "../gqlClient.js";
import { concertsFormatter } from "../formatters/index.js";

export const getConcerts = async ({
  skip,
  first,
  order = ConcertModelOrderBy.PositionAsc,
}: GetConcertsQueryVariables): Promise<{
  data: Concert[];
  /** True when the request failed, so callers can tell a failure from an empty page. */
  error: boolean;
}> => {
  try {
    const { data, error } = await client.query<GetConcertsQuery, GetConcertsQueryVariables>(
      GetConcertsDocument,
      {
        skip,
        first,
        order,
      },
    );

    return {
      data: data?.allConcerts ? concertsFormatter(data.allConcerts) : [],
      error: Boolean(error),
    };
  } catch (error) {
    if (error instanceof Error) console.log(error.message);
    return { data: [], error: true };
  }
};
