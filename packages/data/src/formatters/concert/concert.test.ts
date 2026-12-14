import { describe, expect, it } from "vitest";

import { concertFormatter } from "./concert.js";

describe("concertFormatter", () => {
  it("should return a location object", () => {
    expect(
      concertFormatter({
        __typename: "ConcertRecord",
        poster: null,
        _createdAt: "some date time string",
        _updatedAt: "some date time string",
        _firstPublishedAt: "some date time string",
        _publishedAt: "some date time string",
        id: "some-id",
        title: "required title",
        locations: [
          {
            id: "ignore-this-id",
            _createdAt: "some date time string",
            dateTime: null,
            ticketLink: null,
            location: {
              id: "location-id",
              title: "Location Title",
              addressTitle: null,
              address: null,
            },
          },
        ],
        content: [],
        slug: "some-slug",
      }),
    ).toEqual({
      id: "some-id",
      image: undefined,
      locations: [
        {
          address: null,
          id: "location-id",
          lat: null,
          lng: null,
          startTime: null,
          ticketLink: null,
          title: "Location Title",
        },
      ],
      title: "required title",
      url: "/concerten/some-slug",
      content: [],
    });
  });

  it("should dedupe locations", () => {
    expect(
      concertFormatter({
        __typename: "ConcertRecord",
        poster: null,
        _createdAt: "some date time string",
        _updatedAt: "some date time string",
        _firstPublishedAt: "some date time string",
        _publishedAt: "some date time string",
        id: "some-id",
        title: "required title",
        locations: [
          {
            id: "ignore-this-id",
            _createdAt: "some date time string",
            dateTime: null,
            ticketLink: null,
            location: {
              title: "Location Title",
              id: "location-id",
              addressTitle: null,
              address: null,
            },
          },
          {
            id: "ignore-this-id",
            _createdAt: "some date time string",
            dateTime: null,
            ticketLink: null,
            location: {
              title: "Location Title",
              id: "location-id",
              addressTitle: null,
              address: null,
            },
          },
        ],
        content: [],
        slug: "some-slug",
      }),
    ).toEqual({
      id: "some-id",
      image: undefined,
      locations: [
        {
          address: null,
          id: "location-id",
          lat: null,
          lng: null,
          startTime: null,
          ticketLink: null,
          title: "Location Title",
        },
      ],
      title: "required title",
      url: "/concerten/some-slug",
      content: [],
    });
  });

  it("should keep several dates at the same venue", () => {
    expect(
      concertFormatter({
        __typename: "ConcertRecord",
        poster: null,
        _createdAt: "some date time string",
        _updatedAt: "some date time string",
        _firstPublishedAt: "some date time string",
        _publishedAt: "some date time string",
        id: "some-id",
        title: "required title",
        locations: [
          {
            id: "first-location-item-id",
            _createdAt: "some date time string",
            dateTime: "2024-04-07T15:00:00+02:00",
            ticketLink: null,
            location: {
              id: "location-id",
              title: "Location Title",
              addressTitle: null,
              address: null,
            },
          },
          {
            id: "second-location-item-id",
            _createdAt: "some date time string",
            dateTime: "2024-04-14T15:00:00+02:00",
            ticketLink: null,
            location: {
              id: "location-id",
              title: "Location Title",
              addressTitle: null,
              address: null,
            },
          },
        ],
        content: [],
        slug: "some-slug",
      })?.locations,
    ).toEqual([
      {
        address: null,
        id: "location-id",
        lat: null,
        lng: null,
        startTime: "2024-04-07T15:00:00+02:00",
        ticketLink: null,
        title: "Location Title",
      },
      {
        address: null,
        id: "location-id",
        lat: null,
        lng: null,
        startTime: "2024-04-14T15:00:00+02:00",
        ticketLink: null,
        title: "Location Title",
      },
    ]);
  });

  it("lists a date from the later of the concert's publication and the date's creation", () => {
    const locationItem = (id: string, createdAt: string) => ({
      id,
      _createdAt: createdAt,
      dateTime: "2027-01-25T20:00:00+01:00",
      ticketLink: "https://tickets.example.com",
      location: null,
    });

    const locations = concertFormatter({
      __typename: "ConcertRecord",
      poster: null,
      _createdAt: "2026-09-01T09:00:00Z",
      _updatedAt: "2026-11-02T10:00:00Z",
      _firstPublishedAt: "2026-10-01T12:00:00+02:00",
      _publishedAt: "2026-11-02T10:00:00Z",
      id: "some-id",
      title: "required title",
      locations: [
        locationItem("added-before-publishing", "2026-09-01T09:00:00Z"),
        locationItem("added-later", "2026-11-02T10:00:00Z"),
      ],
      content: [],
      slug: "some-slug",
    })?.locations;

    expect(locations?.map((location) => location.listedAt)).toEqual([
      "2026-10-01T12:00:00+02:00",
      "2026-11-02T10:00:00Z",
    ]);
  });
});
