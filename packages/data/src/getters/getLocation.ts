import { type LoggerOptions, logger as defaultLogger } from "@mono/utils";

import { locationFormatter } from "../formatters/index.js";
import { GetLocationDocument, type GetLocationQueryVariables } from "../generated/graphql.js";
import type { Location } from "../types/location.js";
import { type QueryResult, runQuery } from "./runQuery.js";

export const getLocation = (
  { id }: GetLocationQueryVariables,
  { logger = defaultLogger }: LoggerOptions = {},
): Promise<QueryResult<Location | null>> =>
  runQuery(
    GetLocationDocument,
    { id },
    {
      format: (data) => (data?.location ? locationFormatter(data.location) : null),
      fallback: null,
      logger,
    },
  );
