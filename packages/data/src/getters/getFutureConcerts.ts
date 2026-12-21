import { type LoggerOptions, logger as defaultLogger } from "@mono/utils";

import { concertsFormatter } from "../formatters/index.js";
import {
  ConcertModelOrderBy,
  GetFutureConcertsDocument,
  type GetFutureConcertsQueryVariables,
} from "../generated/graphql.js";
import type { Concert } from "../types/concert.js";
import { type QueryResult, runQuery } from "./runQuery.js";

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

export const getFutureConcerts = (
  { skip, first, order = ConcertModelOrderBy.PositionDesc, filter, now }: Props,
  { logger = defaultLogger }: LoggerOptions = {},
): Promise<QueryResult<Concert[]>> =>
  runQuery(
    GetFutureConcertsDocument,
    { skip, first, order, filter },
    {
      format: (data) =>
        (data?.allConcerts ? concertsFormatter(data.allConcerts, { logger }) : []).filter(
          (concert) => isFutureConcert(concert, now),
        ),
      fallback: [],
      logger,
    },
  );
