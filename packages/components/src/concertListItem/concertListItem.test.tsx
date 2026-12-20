// @vitest-environment happy-dom
import { getConcert } from "@mono/data";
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

vi.mock("../location/index.js", async () => {
  const originalModule =
    await vi.importActual<typeof import("../location/index.js")>("../location/index.js");
  return {
    ...originalModule,
    Location: vi.fn(() => <p>Location Component</p>),
  };
});

vi.mock("@mono/data", async (importOriginal) => ({
  isDateToFollow: (await importOriginal<typeof import("@mono/data")>()).isDateToFollow,
  getConcert: vi.fn(),
}));

const getConcertMock = vi.mocked(getConcert);

describe("Concert component", () => {
  it("shows all the data", () => {
    getConcertMock.mockResolvedValue({
      data: mockConcert,
      error: undefined,
    });

    const { container } = renderWithIntl(<ConcertListItem data={mockConcert} />);

    expect(container).toMatchSnapshot();

    expect(screen.getByText("name")).toBeInTheDocument();
  });

  it("shows that the date is still to follow for a recent location item without a date", () => {
    const location = mockConcert.locations[0];
    if (!location) throw new Error("The mock concert needs a location");
    const listedAt = new Date().toISOString();

    const { container } = renderWithIntl(
      <ConcertListItem
        data={{
          ...mockConcert,
          locations: [{ ...location, startTime: null, ticketLink: null, listedAt }],
        }}
      />,
    );
    const item = within(container);

    expect(item.getByText("test")).toBeInTheDocument();
    expect(item.getByText("Datum volgt")).toBeInTheDocument();
    expect(item.getByText("Link voor de kaartverkoop volgt spoedig")).toBeInTheDocument();
    expect(item.queryByText("Concert voorbij")).not.toBeInTheDocument();
  });

  it("hides a location item whose date never came, such as for a cancelled concert", () => {
    const location = mockConcert.locations[0];
    if (!location) throw new Error("The mock concert needs a location");

    const { container } = renderWithIntl(
      <ConcertListItem
        data={{
          ...mockConcert,
          locations: [{ ...location, startTime: null, listedAt: "2020-02-01T10:00:00Z" }],
        }}
      />,
    );
    const item = within(container);

    expect(item.queryByText("test")).not.toBeInTheDocument();
    expect(item.queryByText("Datum volgt")).not.toBeInTheDocument();
  });
});
