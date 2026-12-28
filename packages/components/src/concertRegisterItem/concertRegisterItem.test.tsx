// @vitest-environment happy-dom
import type { Concert, Location } from "@mono/data";
import { within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { renderWithIntl } from "../test-utils/renderWithIntl.js";
import { ConcertRegisterItem } from "./concertRegisterItem.jsx";

vi.mock("@mono/next-js", () => ({
  Link: ({ children, ...props }: React.ComponentProps<"a">) => <a {...props}>{children}</a>,
  Image: ({ src, alt }: { src: string; alt: string }) => <img src={src} alt={alt} />,
}));

const now = new Date("2027-01-01T12:00:00Z");

const location: Location = {
  id: "amstelkerk",
  title: "Amstelkerk",
  address: "Amstelveld 10, Amsterdam",
  startTime: "2027-01-25T19:00:00Z",
  ticketLink: "https://example.com/tickets",
  lat: 0,
  lng: 0,
};

const concert: Concert = {
  id: "blue-monday",
  title: "Blue Monday",
  image: undefined,
  locations: [location],
  url: "/concerten/blue-monday",
  content: [],
};

const renderItem = (locations: Location[]) =>
  within(
    renderWithIntl(<ConcertRegisterItem data={{ ...concert, locations }} now={now} />).container,
  );

describe("ConcertRegisterItem", () => {
  it("shows the date, the venue and the tickets", () => {
    const item = renderItem([location]);

    expect(item.getByRole("time")).toHaveTextContent("25 januari 2027 maandag, 20:00");
    expect(item.getByText("Amstelkerk")).toBeInTheDocument();
    expect(item.getByRole("link", { name: /Koop nu kaarten/ })).toHaveAttribute(
      "href",
      "https://example.com/tickets",
    );
  });

  it("links to the concert from its title and from a link below the details", () => {
    const item = renderItem([location]);

    for (const name of ["Blue Monday", "Bekijk concert: Blue Monday"]) {
      expect(item.getByRole("link", { name })).toHaveAttribute("href", "/concerten/blue-monday");
    }
  });

  it("shows every date with its own tickets", () => {
    const item = renderItem([
      { ...location, startTime: "2026-12-20T19:00:00Z" },
      { ...location, id: "waalse-kerk", title: "Waalse Kerk", ticketLink: null },
    ]);

    expect(item.getAllByRole("time")).toHaveLength(2);
    expect(item.getByText("Concert voorbij")).toBeInTheDocument();
    expect(item.getByText("Link voor de kaartverkoop volgt spoedig")).toBeInTheDocument();
    expect(item.queryByRole("link", { name: /Koop nu kaarten/ })).not.toBeInTheDocument();
  });

  it("says that a date is still to follow", () => {
    const item = renderItem([{ ...location, startTime: null, ticketLink: null }]);

    expect(item.getByText("Datum volgt")).toBeInTheDocument();
    expect(item.queryByRole("time")).not.toBeInTheDocument();
  });

  it("keeps the link to a concert without locations", () => {
    const item = renderItem([]);

    expect(item.getByRole("link", { name: "Bekijk concert: Blue Monday" })).toBeInTheDocument();
  });
});
