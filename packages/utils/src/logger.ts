/**
 * Where code reports what went wrong. Functions that log take one as an
 * argument, so tests pass a fake and assert on it instead of spying on
 * `console`.
 */
export interface Logger {
  error: (...data: unknown[]) => void;
  warn: (...data: unknown[]) => void;
  info: (...data: unknown[]) => void;
}

/** The logger to use when none is passed in. The only place that writes to the console. */
export const logger: Logger = {
  error: (...data) => console.error(...data),
  warn: (...data) => console.warn(...data),
  info: (...data) => console.info(...data),
};

/** The second argument of a function that logs. Leave `logger` out to log to the console. */
export interface LoggerOptions {
  logger?: Logger;
}
