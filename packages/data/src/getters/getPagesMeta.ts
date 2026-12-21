import { type LoggerOptions, logger as defaultLogger } from "@mono/utils";

import { GetPagesMetaDocument, type GetPagesMetaQuery } from "../generated/graphql.js";
import { type QueryResult, runQuery } from "./runQuery.js";

export const getPagesMeta = ({ logger = defaultLogger }: LoggerOptions = {}): Promise<
  QueryResult<GetPagesMetaQuery["_allPagesMeta"] | null>
> =>
  runQuery(
    GetPagesMetaDocument,
    {},
    { format: (data) => data?._allPagesMeta ?? null, fallback: null, logger },
  );
