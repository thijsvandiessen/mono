import { type LoggerOptions, logger as defaultLogger } from "@mono/utils";

import { pageUrlFormatter } from "../formatters/index.js";
import { GetPagesDocument, type GetPagesQueryVariables } from "../generated/graphql.js";
import type { PageLink } from "../types/pageLink.js";
import { type QueryResult, runQuery } from "./runQuery.js";

export const getPages = (
  { skip, first }: GetPagesQueryVariables,
  { logger = defaultLogger }: LoggerOptions = {},
): Promise<QueryResult<PageLink[]>> =>
  runQuery(
    GetPagesDocument,
    { skip, first },
    {
      format: (data) => (data?.allPages.length ? pageUrlFormatter(data.allPages) : []),
      fallback: [],
      logger,
    },
  );
