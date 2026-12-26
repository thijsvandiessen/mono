import { type LoggerOptions, logger as defaultLogger } from "@mono/utils";

import { GetSiteInfoDocument, type GetSiteInfoQuery } from "../generated/graphql.js";
import { type QueryResult, runQuery } from "./runQuery.js";

export const getSiteInfo = ({ logger = defaultLogger }: LoggerOptions = {}): Promise<
  QueryResult<GetSiteInfoQuery["_site"] | null>
> =>
  runQuery(
    GetSiteInfoDocument,
    {},
    { format: (data) => data?._site ?? null, fallback: null, logger },
  );
