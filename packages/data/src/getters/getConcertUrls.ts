import { type LoggerOptions, logger as defaultLogger } from "@mono/utils";

import { concertUrlFormatter } from "../formatters/index.js";
import {
  ConcertModelOrderBy,
  GetConcertsUrlsDocument,
  type GetConcertsUrlsQueryVariables,
} from "../generated/graphql.js";
import type { PageLink } from "../types/pageLink.js";
import { type QueryResult, runQuery } from "./runQuery.js";

interface Props extends GetConcertsUrlsQueryVariables {
  skip: number;
  first: number;
}

export const getConcertUrls = (
  { skip, first, order = ConcertModelOrderBy.PositionAsc }: Props,
  { logger = defaultLogger }: LoggerOptions = {},
): Promise<QueryResult<PageLink[]>> =>
  runQuery(
    GetConcertsUrlsDocument,
    { skip, first, order },
    {
      format: (data) =>
        data?.allConcerts.length ? concertUrlFormatter(data.allConcerts, "/concerten") : [],
      fallback: [],
      logger,
    },
  );
