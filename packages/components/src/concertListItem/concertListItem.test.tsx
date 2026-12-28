// @vitest-environment happy-dom
import { Link } from "@mono/next-js";
import { screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { renderWithIntl } from "../test-utils/renderWithIntl.js";
import { ConcertListItem } from "./concertListItem.jsx";
import { mockConcert } from "./mocks/mockConcert.js";

vi.mock("@mono/next-js", () => {
  return {
    Link: vi.fn(({ href, onClick, className, children }) => (
      <a className={className} href={href} onClick={onClick}>
        {children}
      </a>
    )),
    Image: vi.fn((className, src, alt, width, height) => (
      <img className={className} src={src} alt={alt} width={width} height={height} />
    )),
  };
});

const now = new Date("2026-01-01");

describe("Concert component", () => {
  it("shows all the data", () => {
    const { container } = renderWithIntl(<ConcertListItem data={mockConcert} now={now} />);

    expect(container).toMatchSnapshot();

    expect(screen.getByText("name")).toBeInTheDocument();
    // Fails if the component was loaded with another test file's @mono/next-js.
    expect(vi.mocked(Link)).toHaveBeenCalled();
  });

  it("shows the year of a date that has passed, but not of one to come", () => {
    const location = mockConcert.locations[0];
    if (!location) throw new Error("The mock concert needs a location");

    const { container } = renderWithIntl(
      <ConcertListItem
        data={{
          ...mockConcert,
          locations: [
            { ...location, id: "past", startTime: "2024-05-20T18:00:00Z" },
            { ...location, id: "future", startTime: "2026-05-20T18:00:00Z" },
          ],
        }}
        now={now}
      />,
    );
    const item = within(container);

    expect(item.getByText("Maandag 20 mei 2024 — 20:00")).toBeInTheDocument();
    expect(item.getByText(/20 mei — 20:00$/)).toBeInTheDocument();
  });

  it("shows that the date is still to follow for a location item without a date", () => {
    const location = mockConcert.locations[0];
    if (!location) throw new Error("The mock concert needs a location");

    const { container } = renderWithIntl(
      <ConcertListItem
        data={{
          ...mockConcert,
          locations: [{ ...location, startTime: null, ticketLink: null }],
        }}
        now={now}
      />,
    );
    const item = within(container);

    expect(item.getByText("test")).toBeInTheDocument();
    expect(item.getByText("Datum volgt")).toBeInTheDocument();
    expect(item.getByText("Link voor de kaartverkoop volgt spoedig")).toBeInTheDocument();
    expect(item.queryByText("Concert voorbij")).not.toBeInTheDocument();
  });
});
