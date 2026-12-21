/*
 * Entry point for an app's src/instrumentation.ts, which Next.js loads on the
 * server. Separate from the main entry, which client components import.
 */
import { createOnRequestError } from "./onRequestError.js";

export { createOnRequestError } from "./onRequestError.js";
export const onRequestError = createOnRequestError();
