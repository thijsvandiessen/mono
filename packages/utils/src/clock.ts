/**
 * The current time. The only place that reads the system clock: everything
 * else takes the time as an argument, so it stays a pure function that tests
 * call with a fixed date instead of faking timers.
 */
export const now = (): Date => new Date();
