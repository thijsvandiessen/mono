import { type LoggerOptions, logger as defaultLogger } from "@mono/utils";

import { GetConcertsMetaDocument, type GetConcertsMetaQuery } from "../generated/graphql.js";
import { type QueryResult, runQuery } from "./runQuery.js";

export const getConcertsMeta = ({ logger = defaultLogger }: LoggerOptions = {}): Promise<
  QueryResult<GetConcertsMetaQuery["_allConcertsMeta"] | null>
> =>
  runQuery(
    GetConcertsMetaDocument,
    {},
    { format: (data) => data?._allConcertsMeta ?? null, fallback: null, logger },
  );
