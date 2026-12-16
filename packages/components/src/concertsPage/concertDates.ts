import type { Concert } from "@mono/data";

const startTimes = (concert: Concert): number[] =>
  concert.locations
    .map((location) => (location.startTime ? new Date(location.startTime).getTime() : Number.NaN))
    .filter((time) => !Number.isNaN(time));

/**
 * Keeps only the concerts that still have a date ahead of them, sorted like an
 * agenda: the concert that is played first comes first.
 */
export const upcomingConcerts = (concerts: Concert[], now: Date = new Date()): Concert[] =>
  concerts
    .map((concert) => {
      const upcoming = startTimes(concert).filter((time) => time > now.getTime());
      return { concert, next: upcoming.length > 0 ? Math.min(...upcoming) : null };
    })
    .filter((item): item is { concert: Concert; next: number } => item.next !== null)
    .toSorted((a, b) => a.next - b.next)
    .map(({ concert }) => concert);

/**
 * The concerts for the archive: every concert that isn't upcoming.
 *
 * Concerts whose dates have all passed come first, most recently played first.
 * Concerts without any date follow, in the order the CMS lists them, so every
 * concert in the CMS is listed on either the concerts page or the archive.
 */
export const pastConcerts = (concerts: Concert[], now: Date = new Date()): Concert[] => {
  const played: { concert: Concert; last: number }[] = [];
  const undated: Concert[] = [];

  for (const concert of concerts) {
    const times = startTimes(concert);
    if (times.length === 0) undated.push(concert);
    else if (times.every((time) => time <= now.getTime())) {
      played.push({ concert, last: Math.max(...times) });
    }
  }

  return [...played.toSorted((a, b) => b.last - a.last).map(({ concert }) => concert), ...undated];
};
