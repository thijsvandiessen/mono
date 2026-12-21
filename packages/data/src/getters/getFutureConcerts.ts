import { type LoggerOptions, logger as defaultLogger } from "@mono/utils";
import type { CombinedError } from "@urql/core";

import { concertsFormatter } from "../formatters/index.js";
import {
  ConcertModelOrderBy,
  GetFutureConcertsDocument,
  type GetFutureConcertsQuery,
  type GetFutureConcertsQueryVariables,
} from "../generated/graphql.js";
import { client } from "../gqlClient.js";
import type { Concert } from "../types/concert.js";

/** Whether the concert has a date still to come, or a date not known yet. */
export const isFutureConcert = (concert: Concert, now: Date): boolean =>
  concert.locations.some((location) => {
    if (!location?.startTime) return true;
    return new Date(location.startTime) > now;
  });

interface Props extends GetFutureConcertsQueryVariables {
  skip: number;
  first: number;
  /** The current time: concerts with a date before it are left out. */
  now: Date;
}

export const getFutureConcerts = async (
  { skip, first, order = ConcertModelOrderBy.PositionDesc, filter, now }: Props,
  { logger = defaultLogger }: LoggerOptions = {},
): Promise<
  | {
      data: Concert[];
      error?: CombinedError;
    }
  | {
      data: Concert[];
      error: unknown;
    }
> => {
  try {
    const { data, error } = await client.query<
      GetFutureConcertsQuery,
      GetFutureConcertsQueryVariables
    >(GetFutureConcertsDocument, {
      skip,
      first,
      order,
      filter,
    });

    const allConcerts = data?.allConcerts ? concertsFormatter(data?.allConcerts, { logger }) : [];

    const concerts = allConcerts.filter((concert) => isFutureConcert(concert, now));

    return {
      data: concerts,
      error,
    };
  } catch (error) {
    if (error instanceof Error) logger.error(error.message);
    return { data: [], error };
  }
};
