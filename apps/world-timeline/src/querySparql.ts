export type SparqlBinding = Record<string, { value: string } | undefined>;

type SparqlResponse = {
  results: { bindings: SparqlBinding[] };
};

export async function querySparql(
  query: string,
  endpoint = "https://query.wikidata.org/sparql",
): Promise<SparqlBinding[]> {
  const response = await fetch(`${endpoint}?query=${encodeURIComponent(query)}`, {
    headers: { Accept: "application/sparql-results+json" },
  });
  if (!response.ok) throw new Error(`SPARQL query failed with status ${response.status}`);

  const { results } = (await response.json()) as SparqlResponse;
  return results.bindings;
}
