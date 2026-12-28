import type { Concert, SiteMetadata } from "@mono/data";

interface Props {
  concert: Concert;
  description?: string;
  siteMetadata: SiteMetadata;
}

/** schema.org `MusicEvent` objects for every date of a concert. */
export const concertEvents = ({ concert, description, siteMetadata }: Props) => {
  const base = siteMetadata.base_url || undefined;
  // A generated poster has a path on this site instead of a full URL.
  const imageUrl =
    concert.image?.url && base ? new URL(concert.image.url, base).href : concert.image?.url;
  const performer = siteMetadata.title
    ? { "@type": "MusicGroup", name: siteMetadata.title, url: base }
    : undefined;

  return concert.locations
    .filter((location) => location.startTime)
    .map((location) => {
      const venue = location.title || location.address;
      return {
        "@context": "https://schema.org",
        "@type": "MusicEvent",
        name: concert.title,
        description,
        url: base ? new URL(concert.url, base).href : undefined,
        image: imageUrl ? [imageUrl] : undefined,
        startDate: location.startTime,
        // A concert is a one-night event: it ends on the day it starts.
        endDate: location.startTime?.slice(0, 10),
        eventStatus: "https://schema.org/EventScheduled",
        eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
        location: venue
          ? {
              "@type": "Place",
              name: venue,
              address: location.address || venue,
              geo:
                location.lat !== null && location.lng !== null
                  ? { "@type": "GeoCoordinates", latitude: location.lat, longitude: location.lng }
                  : undefined,
            }
          : undefined,
        offers: location.ticketLink
          ? {
              "@type": "Offer",
              url: location.ticketLink,
              availability: "https://schema.org/InStock",
              validFrom: location.listedAt,
            }
          : undefined,
        performer,
        organizer: performer,
      };
    });
};

/**
 * Lets search engines show the concert as an event, with its date, venue and
 * ticket link. See https://developers.google.com/search/docs/appearance/structured-data/event.
 */
export const ConcertStructuredData = (props: Props) => {
  const events = concertEvents(props);
  if (events.length === 0) return null;

  return (
    <script
      type="application/ld+json"
      // Escape `<` so text from the CMS can never close the script tag.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(events).replaceAll("<", "\\u003c") }}
    />
  );
};
