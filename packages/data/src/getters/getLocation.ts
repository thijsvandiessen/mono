import { type LoggerOptions, logger as defaultLogger } from "@mono/utils";
import type { CombinedError } from "@urql/core";

import { locationFormatter } from "../formatters/index.js";
import {
  GetLocationDocument,
  type GetLocationQuery,
  type GetLocationQueryVariables,
} from "../generated/graphql.js";
import { client } from "../gqlClient.js";
import type { Location } from "../types/location.js";

export const getLocation = async (
  { id }: GetLocationQueryVariables,
  { logger = defaultLogger }: LoggerOptions = {},
): Promise<
  | {
      data: Location | null;
      error?: CombinedError;
    }
  | {
      data: null;
      error: unknown;
    }
> => {
  try {
    const { data, error } = await client.query<GetLocationQuery, GetLocationQueryVariables>(
      GetLocationDocument,
      {
        id,
      },
    );

    return {
      data: data?.location ? locationFormatter(data.location) : null,
      error,
    };
  } catch (error) {
    if (error instanceof Error) logger.error(error.message);
    return { data: null, error };
  }
};
