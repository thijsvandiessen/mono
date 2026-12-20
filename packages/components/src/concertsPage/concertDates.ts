import { type Concert, isDateToFollow } from "@mono/data";

const parse = (startTime: string | null): number =>
  startTime ? new Date(startTime).getTime() : Number.NaN;

const startTimes = (concert: Concert): number[] =>
  concert.locations
    .map((location) => parse(location.startTime))
    .filter((time) => !Number.isNaN(time));

/**
 * A recent location item without a date means the concert is planned but its
 * date is not known yet: the site shows "date to follow" until it is filled in.
 */
const hasDateToFollow = (concert: Concert, now: Date): boolean =>
  concert.locations.some((location) => isDateToFollow(location, now));

/**
 * Keeps the concerts that are still to come, sorted like an agenda.
 *
 * Concerts with a date ahead of them come first, the one played first on top.
 * Concerts whose date is still to follow come after them, in the order the CMS
 * lists them.
 */
export const upcomingConcerts = (concerts: Concert[], now: Date = new Date()): Concert[] => {
  const dated: { concert: Concert; next: number }[] = [];
  const dateToFollow: Concert[] = [];

  for (const concert of concerts) {
    const upcoming = startTimes(concert).filter((time) => time > now.getTime());
    if (upcoming.length > 0) dated.push({ concert, next: Math.min(...upcoming) });
    else if (hasDateToFollow(concert, now)) dateToFollow.push(concert);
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
 * Concerts without any date follow, in the order the CMS lists them: those
 * without location items, and those whose date never came, such as concerts
 * cancelled during the coronavirus pandemic. So every concert in the CMS is
 * listed on either the concerts page or the archive.
 */
export const pastConcerts = (concerts: Concert[], now: Date = new Date()): Concert[] => {
  const played: { concert: Concert; last: number }[] = [];
  const unscheduled: Concert[] = [];

  for (const concert of concerts) {
    if (hasDateToFollow(concert, now)) continue;
    const times = startTimes(concert);
    if (times.length === 0) unscheduled.push(concert);
    else if (times.every((time) => time <= now.getTime())) {
      played.push({ concert, last: Math.max(...times) });
    }
  }

  return [
    ...played.toSorted((a, b) => b.last - a.last).map(({ concert }) => concert),
    ...unscheduled,
  ];
};
