// @vitest-environment happy-dom
import { getLocation } from "@mono/data";
import { renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useLocation } from "./useLocation.js";

vi.mock("@mono/data", async () => {
  const originalModule = await vi.importActual<typeof import("@mono/data")>("@mono/data");
  return {
    ...originalModule,
    getLocation: vi.fn(),
  };
});

const getLocationMock = vi.mocked(getLocation);
describe("useLocation", () => {
  it("should return the number of pages", async () => {
    getLocationMock.mockResolvedValue({
      data: {
        id: "some-id",
        title: "title",
        address: "address",
        lat: null,
        lng: null,
        ticketLink: null,
        startTime: null,
      },
      error: undefined,
    });

    const { result } = renderHook(() => useLocation({ id: "some-id" }));

    await waitFor(() => {
      expect(result.current).toEqual({
        address: "address",
        id: "some-id",
        lat: null,
        lng: null,
        startTime: null,
        ticketLink: null,
        title: "title",
      });
    });
  });

  it("should call getLocation with the id", async () => {
    getLocationMock.mockResolvedValue({
      data: {
        id: "some-id",
        title: "title",
        address: "address",
        lat: null,
        lng: null,
        ticketLink: null,
        startTime: null,
      },
      error: undefined,
    });

    renderHook(() => useLocation({ id: "some-id" }));

    await waitFor(() => {
      expect(getLocationMock).toHaveBeenCalledWith({ id: "some-id" });
    });
  });

  it("should return null when no data is found", async () => {
    getLocationMock.mockResolvedValue({ data: null, error: undefined });

    const { result } = renderHook(() => useLocation({ id: "some-id" }));

    await waitFor(() => {
      expect(result.current).toBeNull();
    });
  });
});
