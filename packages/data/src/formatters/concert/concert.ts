import { slugFormatter } from "@mono/utils";

import type { ConcertDetailFragment } from "../../generated/graphql.js";
import type { Concert } from "../../types/concert.js";
import { isOfTypeCloudinaryAsset } from "../../types/image.js";
import type { Location } from "../../types/location.js";
import { formatCloudinaryImage } from "../formatCloudinaryImage.js";
import { locationItemFormatter } from "../location/locationItem.js";
import { concertSchema } from "../schemas.js";

/** The later of two ISO date-times, skipping any that cannot be parsed. */
const latest = (...dates: (string | null | undefined)[]): string | undefined =>
  dates
    .filter((date): date is string => !!date && !Number.isNaN(Date.parse(date)))
    .reduce<string | undefined>(
      (later, date) => (!later || Date.parse(date) > Date.parse(later) ? date : later),
      undefined,
    );

export const concertFormatter = (concert?: ConcertDetailFragment): Concert | undefined => {
  if (!concert?.title) return;
  if (!concert?.slug) return;
  return concertSchema.parse({
    id: concert.id,
    title: concert.title,
    image: formatCloudinaryImage(
      isOfTypeCloudinaryAsset(concert.poster) ? concert.poster : undefined,
    ),
    locations: concert.locations.reduce((prevLocations: Location[], currentLocation) => {
      const location = locationItemFormatter(currentLocation);

      if (!location) return prevLocations;

      /*
       * A date goes on the site when the concert is first published, or later,
       * when the date item (and with it the ticket link) is added.
       */
      const listedAt = latest(concert._firstPublishedAt, currentLocation._createdAt);
      if (listedAt) location.listedAt = listedAt;

      /*
       * A concert can be played on several dates at the same venue, so both the
       * venue and the date are needed to tell two location items apart.
       */
      const isDuplicate = prevLocations.some(
        (loc) => loc.id === location.id && loc.startTime === location.startTime,
      );

      if (!isDuplicate) {
        prevLocations.push(location);
      }

      return prevLocations;
    }, []),
    url: slugFormatter({ slug: concert.slug, prefix: "/concerten" }),
    content: concert.content,
  });
};
