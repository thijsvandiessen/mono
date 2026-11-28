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
    .sort((a, b) => a.next - b.next)
    .map(({ concert }) => concert);

/**
 * Keeps only the concerts that have been played: they have at least one date
 * and every date has passed. The most recently played concert comes first.
 */
export const pastConcerts = (concerts: Concert[], now: Date = new Date()): Concert[] =>
  concerts
    .map((concert) => {
      const times = startTimes(concert);
      const played = times.length > 0 && times.every((time) => time <= now.getTime());
      return { concert, last: played ? Math.max(...times) : null };
    })
    .filter((item): item is { concert: Concert; last: number } => item.last !== null)
    .sort((a, b) => b.last - a.last)
    .map(({ concert }) => concert);
