import { type LoggerOptions, logger as defaultLogger } from "@mono/utils";
import type { CombinedError } from "@urql/core";

import { locationsFormatter } from "../formatters/index.js";
import {
  GetLocationsDocument,
  type GetLocationsQuery,
  type GetLocationsQueryVariables,
} from "../generated/graphql.js";
import { client } from "../gqlClient.js";
import type { Location } from "../types/location.js";

export const getLocations = async (
  { first, skip }: GetLocationsQueryVariables,
  { logger = defaultLogger }: LoggerOptions = {},
): Promise<
  | {
      data: Location[] | null;
      error?: CombinedError;
    }
  | {
      data: null;
      error: unknown;
    }
> => {
  try {
    const { data, error } = await client.query<GetLocationsQuery, GetLocationsQueryVariables>(
      GetLocationsDocument,
      {
        first,
        skip,
      },
    );

    return {
      data: data?.allLocations ? locationsFormatter(data.allLocations) : null,
      error,
    };
  } catch (error) {
    if (error instanceof Error) logger.error(error.message);
    return { data: null, error };
  }
};
