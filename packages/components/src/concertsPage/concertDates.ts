import type { Concert, Location } from "@mono/data";

const time = (location: Location): number =>
  location.startTime ? Date.parse(location.startTime) : Number.NaN;

const startTimes = (concert: Concert): number[] =>
  concert.locations.map(time).filter((value) => !Number.isNaN(value));

const hasUnknownDate = (concert: Concert): boolean =>
  concert.locations.some((location) => Number.isNaN(time(location)));

/** Every date of the concert is known and has passed. */
const isPlayed = (concert: Concert, now: Date): boolean => {
  const times = startTimes(concert);
  return (
    times.length > 0 && !hasUnknownDate(concert) && times.every((value) => value <= now.getTime())
  );
};

/**
 * Whether the DatoCMS order lists the newest concerts last, judged by the
 * concerts that have a date: do their dates mostly go up or down in that order?
 */
const newestLast = (concerts: Concert[]): boolean => {
  const dates = concerts
    .map(startTimes)
    .filter((times) => times.length > 0)
    .map((times) => Math.max(...times));
  let up = 0;
  let down = 0;
  for (let index = 1; index < dates.length; index++) {
    const date = dates[index] ?? 0;
    const previous = dates[index - 1] ?? 0;
    if (date > previous) up++;
    else if (date < previous) down++;
  }
  return up >= down;
};

/**
 * The ids of the concerts whose location items without a date are dates still
 * to follow: the concert is planned, but the date is not known yet.
 *
 * DatoCMS has no field for this, so it is read from the order of the concerts
 * in the CMS. A planned concert is added at the newest end of that order. A
 * concert without a date that has a played concert on its newer side is an
 * old one: cancelled (as during the coronavirus pandemic) or added later for
 * the archive. `concerts` must be in the DatoCMS order, as `getAllConcerts`
 * returns them.
 */
export const concertsWithDateToFollow = (
  concerts: Concert[],
  now: Date = new Date(),
): Set<string> => {
  const newestFirst = newestLast(concerts) ? concerts.toReversed() : concerts;
  const ids = new Set<string>();

  for (const concert of newestFirst) {
    if (isPlayed(concert, now)) break;
    if (hasUnknownDate(concert)) ids.add(concert.id);
  }

  return ids;
};

/** The concert without the location items whose date is not known. */
export const withoutUnknownDates = (concert: Concert): Concert => ({
  ...concert,
  locations: concert.locations.filter((location) => !Number.isNaN(time(location))),
});

/**
 * Keeps the concerts that are still to come, sorted like an agenda.
 *
 * Concerts with a date ahead of them come first, the one played first on top.
 * Concerts whose date is still to follow come after them, in the DatoCMS order.
 * `concerts` must be in the DatoCMS order.
 */
export const upcomingConcerts = (concerts: Concert[], now: Date = new Date()): Concert[] => {
  const toFollow = concertsWithDateToFollow(concerts, now);
  const dated: { concert: Concert; next: number }[] = [];
  const dateToFollow: Concert[] = [];

  for (const concert of concerts) {
    const keep = toFollow.has(concert.id) ? concert : withoutUnknownDates(concert);
    const upcoming = startTimes(concert).filter((value) => value > now.getTime());
    if (upcoming.length > 0) dated.push({ concert: keep, next: Math.min(...upcoming) });
    else if (toFollow.has(concert.id)) dateToFollow.push(keep);
  }

  return [
    ...dated.toSorted((a, b) => a.next - b.next).map(({ concert }) => concert),
    ...dateToFollow,
  ];
};

/**
 * The concerts for the archive: every concert that isn't upcoming.
 *
 * Concerts whose dates have all passed come first, most recently played first.
 * Concerts without any known date follow, in the DatoCMS order: those without
 * location items, and those whose date never came, such as cancelled ones. So
 * every concert in the CMS is listed on either the concerts page or the
 * archive. Location items without a date are left out. `concerts` must be in
 * the DatoCMS order.
 */
export const pastConcerts = (concerts: Concert[], now: Date = new Date()): Concert[] => {
  const toFollow = concertsWithDateToFollow(concerts, now);
  const played: { concert: Concert; last: number }[] = [];
  const undated: Concert[] = [];

  for (const concert of concerts) {
    if (toFollow.has(concert.id)) continue;
    const times = startTimes(concert);
    if (times.length === 0) undated.push(withoutUnknownDates(concert));
    else if (times.every((value) => value <= now.getTime())) {
      played.push({ concert: withoutUnknownDates(concert), last: Math.max(...times) });
    }
  }

  return [...played.toSorted((a, b) => b.last - a.last).map(({ concert }) => concert), ...undated];
};
