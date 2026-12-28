import { type LoggerOptions, logger as defaultLogger } from "@mono/utils";
import type { Instrumentation } from "next";

/** The digest Next.js gives a server error. The error page shows it, to match a report to this log line. */
const digestOf = (error: unknown): string | undefined =>
  typeof error === "object" &&
  error !== null &&
  "digest" in error &&
  typeof error.digest === "string"
    ? error.digest
    : undefined;

/**
 * Next.js calls `onRequestError` for every error thrown while it renders a page,
 * runs a route handler or a server action. This logs one line with the route it
 * failed in. Request headers are left out: they hold cookies and tokens.
 */
export const createOnRequestError =
  ({ logger = defaultLogger }: LoggerOptions = {}): Instrumentation.onRequestError =>
  (error, request, context) => {
    logger.error("Request failed", {
      message: error instanceof Error ? error.message : String(error),
      digest: digestOf(error),
      method: request.method,
      path: request.path,
      routePath: context.routePath,
      routeType: context.routeType,
      renderSource: context.renderSource,
      revalidateReason: context.revalidateReason,
    });
  };
