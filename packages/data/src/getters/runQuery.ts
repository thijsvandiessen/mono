import type { Logger } from "@mono/utils";
import type { AnyVariables, DocumentInput } from "@urql/core";

import { client } from "../gqlClient.js";

/**
 * What every getter returns: the formatted data, or its fallback when the
 * request failed. `error` is set on failure, so a caller can tell a failure
 * from an empty result.
 */
export interface QueryResult<T> {
  data: T;
  error?: Error;
}

interface Options<Data, Result> {
  /** Turns the response into what the getter returns. */
  format: (data: Data | undefined) => Result;
  /** What the getter returns when the request throws. */
  fallback: Result;
  logger: Logger;
}

/**
 * Runs a query for a getter: formats the response, and when the request
 * throws, logs the error and returns the fallback instead.
 */
export const runQuery = async <Data, Variables extends AnyVariables, Result>(
  document: DocumentInput<Data, Variables>,
  variables: Variables,
  { format, fallback, logger }: Options<Data, Result>,
): Promise<QueryResult<Result>> => {
  try {
    const { data, error } = await client.query<Data, Variables>(document, variables);
    return { data: format(data), error };
  } catch (thrown) {
    const error = thrown instanceof Error ? thrown : new Error(String(thrown));
    logger.error(error.message);
    return { data: fallback, error };
  }
};
