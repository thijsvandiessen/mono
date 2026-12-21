import { type LoggerOptions, logger as defaultLogger } from "@mono/utils";

import { locationsFormatter } from "../formatters/index.js";
import { GetLocationsDocument, type GetLocationsQueryVariables } from "../generated/graphql.js";
import type { Location } from "../types/location.js";
import { type QueryResult, runQuery } from "./runQuery.js";

export const getLocations = (
  { first, skip }: GetLocationsQueryVariables,
  { logger = defaultLogger }: LoggerOptions = {},
): Promise<QueryResult<Location[]>> =>
  runQuery(
    GetLocationsDocument,
    { first, skip },
    {
      format: (data) => (data?.allLocations ? locationsFormatter(data.allLocations) : []),
      fallback: [],
      logger,
    },
  );
