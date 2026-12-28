import { type LoggerOptions, logger as defaultLogger } from "@mono/utils";

import { concertsFormatter } from "../formatters/index.js";
import {
  ConcertModelOrderBy,
  GetConcertsDocument,
  type GetConcertsQueryVariables,
} from "../generated/graphql.js";
import type { Concert } from "../types/concert.js";
import { type QueryResult, runQuery } from "./runQuery.js";

export const getConcerts = (
  { skip, first, order = ConcertModelOrderBy.PositionAsc }: GetConcertsQueryVariables,
  { logger = defaultLogger }: LoggerOptions = {},
): Promise<QueryResult<Concert[]>> =>
  runQuery(
    GetConcertsDocument,
    { skip, first, order },
    {
      format: (data) => (data?.allConcerts ? concertsFormatter(data.allConcerts, { logger }) : []),
      fallback: [],
      logger,
    },
  );
