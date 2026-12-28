import { type LoggerOptions, logger as defaultLogger } from "@mono/utils";

import {
  GetPageDocument,
  type GetPageQuery,
  type GetPageQueryVariables,
} from "../generated/graphql.js";
import { type QueryResult, runQuery } from "./runQuery.js";

export const getPage = (
  { slug }: GetPageQueryVariables,
  { logger = defaultLogger }: LoggerOptions = {},
): Promise<QueryResult<GetPageQuery["page"]>> =>
  runQuery(
    GetPageDocument,
    { slug },
    { format: (data) => data?.page ?? null, fallback: null, logger },
  );
