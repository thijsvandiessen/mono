import { type LoggerOptions, logger as defaultLogger } from "@mono/utils";

import { formatSiteMetadata } from "../formatters/index.js";
import { GetSiteMetadataDocument } from "../generated/graphql.js";
import { type QueryResult, runQuery } from "./runQuery.js";

export const getSiteMetadata = ({ logger = defaultLogger }: LoggerOptions = {}): Promise<
  QueryResult<ReturnType<typeof formatSiteMetadata>>
> =>
  runQuery(
    GetSiteMetadataDocument,
    {},
    {
      format: (data) => formatSiteMetadata(data?.general),
      fallback: formatSiteMetadata(),
      logger,
    },
  );
