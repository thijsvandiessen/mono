import type { Logger } from "@mono/utils";
import { describe, expect, it, vi } from "vitest";

import { concertsFormatter } from "./concerts.js";

describe("concertsFormatter", () => {
  it("should return undefined if there is no concert", () => {
    expect(concertsFormatter([])).toEqual([]);
  });

  it("should return an object", () => {
    expect(
      concertsFormatter([
        {
          __typename: "ConcertRecord",
          poster: null,
          id: "some-id",
          title: "required title",
          slug: "required-slug",
          _updatedAt: "2023-08-14T09:37:24+01:00",
          _createdAt: "2023-09-01T13:32:36+01:00",
          _firstPublishedAt: "some date time string",
          _publishedAt: "some date time string",
          locations: [
            {
              id: "locations-id",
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
        },
      ]),
    ).toEqual([
      {
        id: "some-id",
        title: "required title",
        image: undefined,
        locations: [
          {
            id: "location-id",
            address: null,
            lat: null,
            lng: null,
            startTime: null,
            title: "Location Title",
            ticketLink: null,
          },
        ],
        url: "/concerten/required-slug",
        content: [],
      },
    ]);
  });

  it("should skip and log a concert that cannot be formatted", () => {
    const logger: Logger = { error: vi.fn(), warn: vi.fn(), info: vi.fn() };
    expect(
      concertsFormatter(
        [
          {
            __typename: "ConcertRecord",
            poster: null,
            id: "broken-id",
            title: "required title",
            slug: "required-slug",
            _updatedAt: "2023-08-14T09:37:24+01:00",
            _createdAt: "2023-09-01T13:32:36+01:00",
            _firstPublishedAt: "some date time string",
            _publishedAt: "some date time string",
            // @ts-expect-error the api can return a location item without an id
            locations: [{ location: null }],
            content: [],
          },
          {
            __typename: "ConcertRecord",
            poster: null,
            id: "some-id",
            title: "required title",
            slug: "required-slug",
            _updatedAt: "2023-08-14T09:37:24+01:00",
            _createdAt: "2023-09-01T13:32:36+01:00",
            _firstPublishedAt: "some date time string",
            _publishedAt: "some date time string",
            locations: [],
            content: [],
          },
        ],
        { logger },
      ).map((concert) => concert.id),
    ).toEqual(["some-id"]);
    expect(logger.error).toHaveBeenCalledExactlyOnceWith(
      expect.stringContaining("Could not format concert broken-id"),
    );
  });

  it("should keep a concert without a linked location", () => {
    expect(
      concertsFormatter([
        {
          __typename: "ConcertRecord",
          poster: null,
          id: "some-id",
          title: "required title",
          slug: "required-slug",
          _updatedAt: "2023-08-14T09:37:24+01:00",
          _createdAt: "2023-09-01T13:32:36+01:00",
          _firstPublishedAt: "some date time string",
          _publishedAt: "some date time string",
          locations: [
            {
              id: "location-item-id",
              _createdAt: "some date time string",
              dateTime: "2027-01-25T20:00:00+01:00",
              ticketLink: null,
              location: null,
            },
          ],
          content: [],
        },
      ]),
    ).toEqual([
      {
        id: "some-id",
        title: "required title",
        image: undefined,
        locations: [
          {
            id: "location-item-id",
            address: null,
            lat: null,
            lng: null,
            startTime: "2027-01-25T20:00:00+01:00",
            title: null,
            ticketLink: null,
          },
        ],
        url: "/concerten/required-slug",
        content: [],
      },
    ]);
  });
});
