/*
 * Loaded into the Next.js server with `node --import`. The server may only
 * reach this machine, so a test can never call the real CMS or its webhooks.
 * Other requests get an empty response.
 */
const localHosts = new Set(["127.0.0.1", "localhost"]);
const originalFetch = globalThis.fetch;

globalThis.fetch = (input, init) => {
  const url = new URL(input instanceof Request ? input.url : input);
  if (localHosts.has(url.hostname)) return originalFetch(input, init);
  return Promise.resolve(new Response(null, { status: 204 }));
};
