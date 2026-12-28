import { type LoggerOptions, logger as defaultLogger } from "@mono/utils";

import { concertFormatter } from "../formatters/index.js";
import { GetConcertPageDocument, type GetConcertPageQueryVariables } from "../generated/graphql.js";
import type { Concert } from "../types/concert.js";
import { type QueryResult, runQuery } from "./runQuery.js";

export const getConcertPage = (
  { slug }: GetConcertPageQueryVariables,
  { logger = defaultLogger }: LoggerOptions = {},
): Promise<QueryResult<Concert | null>> =>
  runQuery(
    GetConcertPageDocument,
    { slug },
    {
      format: (data) => (data?.concert ? (concertFormatter(data.concert) ?? null) : null),
      fallback: null,
      logger,
    },
  );
