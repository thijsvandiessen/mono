import { type LoggerOptions, logger as defaultLogger } from "@mono/utils";
import type { DocumentInput } from "@urql/core";

import { navigationFormatter } from "../formatters/index.js";
import {
  GetGeneralInfoDocument,
  type GetGeneralInfoQuery,
  type GetGeneralInfoQueryVariables,
} from "../generated/graphql.js";
import { client } from "../gqlClient.js";
import type { NavigationData } from "../types/navigation.js";

const emptyNavigation: NavigationData = {
  id: "",
  title: "",
  menu: [],
};

const getGeneralInfoDocument: DocumentInput<GetGeneralInfoQuery, GetGeneralInfoQueryVariables> =
  GetGeneralInfoDocument;

export const getGeneralInfo = async ({ logger = defaultLogger }: LoggerOptions = {}): Promise<{
  data: NavigationData;
}> => {
  try {
    const { data } = await client.query<GetGeneralInfoQuery, GetGeneralInfoQueryVariables>(
      getGeneralInfoDocument,
      {},
    );

    if (!data?.general) {
      return { data: emptyNavigation };
    }

    return {
      data: navigationFormatter(data.general),
    };
  } catch (error) {
    if (error instanceof Error) logger.error(error.message);
    return { data: emptyNavigation };
  }
};
