import type { Location } from "./types/location.js";

/**
 * How long a location item without a date stays "date to follow". After that
 * it is taken as a concert that never got its date, such as one cancelled
 * during the coronavirus pandemic, and it no longer counts as upcoming.
 */
export const dateToFollowMaxAgeInDays = 365;

const dayInMs = 24 * 60 * 60 * 1000;

/**
 * True for a location item that has no date yet but was put on the site
 * recently: the concert is planned and its date is still to follow.
 */
export const isDateToFollow = (
  location: Pick<Location, "startTime" | "listedAt">,
  now: Date = new Date(),
): boolean => {
  if (location.startTime && !Number.isNaN(Date.parse(location.startTime))) return false;
  if (!location.listedAt) return false;

  const listedAt = Date.parse(location.listedAt);
  if (Number.isNaN(listedAt)) return false;

  return now.getTime() - listedAt <= dateToFollowMaxAgeInDays * dayInMs;
};
