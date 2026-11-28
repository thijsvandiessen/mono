import { getConcerts } from "@mono/data";
import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useIntersectionObserver } from "./useIntersectionObserver.js";
import { useLoadMoreConcerts } from "./useLoadMoreConcerts.js";

vi.mock("@mono/data", async () => ({
  ...(await vi.importActual<typeof import("@mono/data")>("@mono/data")),
  getConcerts: vi.fn(),
}));

vi.mock("./useIntersectionObserver.js", () => ({
  useIntersectionObserver: vi.fn(),
}));

const getConcertsMock = vi.mocked(getConcerts);
const concert = { id: "1", title: "concert", url: "/concerten/concert", locations: [] };

describe("useLoadMoreConcerts", () => {
  beforeEach(() => {
    getConcertsMock.mockReset();
    vi.mocked(useIntersectionObserver).mockReturnValue([
      { isIntersecting: true } as IntersectionObserverEntry,
    ]);
  });

  it("loads the next concerts when the sentinel is visible", async () => {
    getConcertsMock.mockResolvedValue({ data: [concert], error: false });
    const { result } = renderHook(() =>
      useLoadMoreConcerts({ initialSkip: 10, numberOfConcerts: 11 }),
    );

    await waitFor(() => expect(result.current.concerts).toEqual([concert]));
    expect(result.current.failed).toBe(false);
    expect(getConcertsMock).toHaveBeenCalledTimes(1);
    expect(getConcertsMock).toHaveBeenCalledWith(expect.objectContaining({ skip: 10, first: 10 }));
  });

  it("stops and reports a failure instead of skipping the page", async () => {
    getConcertsMock.mockResolvedValue({ data: [], error: true });
    const { result } = renderHook(() =>
      useLoadMoreConcerts({ initialSkip: 10, numberOfConcerts: 30 }),
    );

    await waitFor(() => expect(result.current.failed).toBe(true));
    expect(getConcertsMock).toHaveBeenCalledTimes(1);

    getConcertsMock.mockResolvedValue({ data: [concert], error: false });
    act(() => result.current.retry());

    // The failed page is fetched again rather than skipped.
    await waitFor(() => expect(result.current.concerts).not.toHaveLength(0));
    expect(getConcertsMock).toHaveBeenNthCalledWith(2, expect.objectContaining({ skip: 10 }));
    expect(result.current.failed).toBe(false);
  });

  it("ignores a response that arrives after unmount", async () => {
    let resolve: (value: Awaited<ReturnType<typeof getConcerts>>) => void = () => {};
    getConcertsMock.mockReturnValue(new Promise((r) => (resolve = r)));
    const { result, unmount } = renderHook(() =>
      useLoadMoreConcerts({ initialSkip: 10, numberOfConcerts: 30 }),
    );

    await waitFor(() => expect(getConcertsMock).toHaveBeenCalledTimes(1));
    const before = result.current;
    unmount();
    await act(() => {
      resolve({ data: [concert], error: false });
      return Promise.resolve();
    });

    expect(result.current).toBe(before);
    expect(result.current.concerts).toEqual([]);
  });
});
