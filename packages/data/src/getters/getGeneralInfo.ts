import { type LoggerOptions, logger as defaultLogger } from "@mono/utils";

import { navigationFormatter } from "../formatters/index.js";
import { GetGeneralInfoDocument } from "../generated/graphql.js";
import type { NavigationData } from "../types/navigation.js";
import { type QueryResult, runQuery } from "./runQuery.js";

const emptyNavigation: NavigationData = {
  id: "",
  title: "",
  menu: [],
};

export const getGeneralInfo = ({ logger = defaultLogger }: LoggerOptions = {}): Promise<
  QueryResult<NavigationData>
> =>
  runQuery(
    GetGeneralInfoDocument,
    {},
    {
      format: (data) => (data?.general ? navigationFormatter(data.general) : emptyNavigation),
      fallback: emptyNavigation,
      logger,
    },
  );
