import type { Concert } from "@mono/data";
import { describe, expect, it } from "vitest";

import { featuredLocation } from "./concertSeo.js";
import { concertEvents } from "./concertStructuredData.jsx";

const location = (id: string, startTime: string | null, extra: object = {}) => ({
  id,
  title: null,
  address: null,
  lat: null,
  lng: null,
  startTime,
  ticketLink: null,
  ...extra,
});

const concert: Concert = {
  id: "blue-monday",
  title: "Blue Monday",
  url: "/concerten/blue-monday",
  image: {
    id: "poster",
    title: "",
    description: "",
    url: "https://img.example.com/poster.jpg",
    width: 800,
    height: 1131,
  },
  locations: [
    location("amstelkerk", "2027-01-25T20:00:00+01:00", {
      title: "Amstelkerk",
      address: "Amstelveld 10, Amsterdam",
      lat: 52.36,
      lng: 4.9,
      ticketLink: "https://tickets.example.com/blue-monday",
      listedAt: "2026-11-02T10:00:00Z",
    }),
    location("no-date", null),
  ],
};

const siteMetadata = {
  base_url: "https://www.lundibleu.nl",
  title: "Lundi Bleu",
  description: "",
  socials: [],
};

describe("featuredLocation", () => {
  const now = new Date("2026-06-01T12:00:00Z");
  const tour: Concert = {
    ...concert,
    locations: [
      location("first", "2026-05-01T20:00:00Z"),
      location("third", "2026-09-01T20:00:00Z"),
      location("second", "2026-07-01T20:00:00Z"),
    ],
  };

  it("picks the next date still to come", () => {
    expect(featuredLocation(tour, now)?.id).toBe("second");
  });

  it("picks the last date when every date has passed", () => {
    expect(featuredLocation(tour, new Date("2027-01-01"))?.id).toBe("third");
  });

  it("returns nothing for a concert without dates", () => {
    expect(featuredLocation({ ...concert, locations: [location("x", null)] }, now)).toBeUndefined();
  });
});

describe("concertEvents", () => {
  it("describes every dated location as a MusicEvent", () => {
    const events = concertEvents({ concert, description: "Description", siteMetadata });

    expect(events).toEqual([
      {
        "@context": "https://schema.org",
        "@type": "MusicEvent",
        name: "Blue Monday",
        description: "Description",
        url: "https://www.lundibleu.nl/concerten/blue-monday",
        image: ["https://img.example.com/poster.jpg"],
        startDate: "2027-01-25T20:00:00+01:00",
        endDate: "2027-01-25",
        eventStatus: "https://schema.org/EventScheduled",
        eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
        location: {
          "@type": "Place",
          name: "Amstelkerk",
          address: "Amstelveld 10, Amsterdam",
          geo: { "@type": "GeoCoordinates", latitude: 52.36, longitude: 4.9 },
        },
        offers: {
          "@type": "Offer",
          url: "https://tickets.example.com/blue-monday",
          availability: "https://schema.org/InStock",
          validFrom: "2026-11-02T10:00:00Z",
        },
        performer: { "@type": "MusicGroup", name: "Lundi Bleu", url: "https://www.lundibleu.nl" },
        organizer: { "@type": "MusicGroup", name: "Lundi Bleu", url: "https://www.lundibleu.nl" },
      },
    ]);
  });

  it("leaves out the venue and offer when they are unknown", () => {
    const [event] = concertEvents({
      concert: { ...concert, locations: [location("tba", "2027-03-01T20:00:00+01:00")] },
      siteMetadata,
    });

    expect(event?.location).toBeUndefined();
    expect(event?.offers).toBeUndefined();
  });
});
