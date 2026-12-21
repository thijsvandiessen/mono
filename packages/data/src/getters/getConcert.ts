import { type LoggerOptions, logger as defaultLogger } from "@mono/utils";

import { concertFormatter } from "../formatters/index.js";
import { GetConcertDocument, type GetConcertQueryVariables } from "../generated/graphql.js";
import type { Concert } from "../types/concert.js";
import { type QueryResult, runQuery } from "./runQuery.js";

export const getConcert = (
  { id }: GetConcertQueryVariables,
  { logger = defaultLogger }: LoggerOptions = {},
): Promise<QueryResult<Concert | null>> =>
  runQuery(
    GetConcertDocument,
    { id },
    {
      format: (data) => (data?.concert ? (concertFormatter(data.concert) ?? null) : null),
      fallback: null,
      logger,
    },
  );
