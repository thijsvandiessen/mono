import { type Concert, ConcertModelOrderBy, getConcerts, getConcertsMeta } from "@mono/data";

// DatoCMS returns at most 100 records per request on most plans.
const pageSize = 100;

/*
 * Concerts have no single date field to filter on in the CMS (a concert has a
 * date per location), so fetch them all and split them by date in code.
 *
 * Throws when a request fails: Next.js would cache a list with concerts missing
 * over the last good page.
 */
export const getAllConcerts = async (): Promise<Concert[]> => {
  const { data: meta, error } = await getConcertsMeta();
  if (!meta) throw new Error("Loading the number of concerts failed", { cause: error });

  const pages = Math.ceil(meta.count / pageSize);
  const results = await Promise.all(
    Array.from({ length: pages }, (_, index) =>
      getConcerts({
        skip: index * pageSize,
        first: pageSize,
        order: ConcertModelOrderBy.PositionAsc,
      }),
    ),
  );
  if (results.some((result) => result.error)) throw new Error("Loading the concerts failed");

  return results.flatMap(({ data }) => data);
};
