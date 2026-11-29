import { type Concert, ConcertModelOrderBy, getConcerts, getConcertsMeta } from "@mono/data";

// DatoCMS returns at most 100 records per request on most plans.
const pageSize = 100;

/*
 * Concerts have no single date field to filter on in the CMS (a concert has a
 * date per location), so fetch them all and split them by date in code.
 */
export const getAllConcerts = async (): Promise<Concert[]> => {
  const { data: meta } = await getConcertsMeta();
  const pages = Math.ceil((meta?.count ?? 0) / pageSize);
  const results = await Promise.all(
    Array.from({ length: pages }, (_, index) =>
      getConcerts({
        skip: index * pageSize,
        first: pageSize,
        order: ConcertModelOrderBy.PositionAsc,
      }),
    ),
  );
  return results.flatMap(({ data }) => data);
};
