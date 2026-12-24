/*
 * DatoCMS answers a refused request, such as one over the rate limit, with the
 * problem in `data`. urql takes that for a result without an error, so the page
 * would be cached as not found. Without its body, urql reports it as an error.
 */
export const fetchFromCms: typeof fetch = async (input, init) => {
  const response = await fetch(input, init);
  if (response.ok) return response;
  await response.body?.cancel();
  return new Response(null, {
    status: response.status,
    statusText: `The CMS answered with status ${response.status}`,
  });
};
