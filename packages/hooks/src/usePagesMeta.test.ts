// @vitest-environment happy-dom
import { getPagesMeta } from "@mono/data";
import { renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { usePagesMeta } from "./usePagesMeta.js";

vi.mock("@mono/data", async () => {
  const originalModule = await vi.importActual<typeof import("@mono/data")>("@mono/data");
  return {
    ...originalModule,
    getPagesMeta: vi.fn(),
  };
});

const getPagesMetaMock = vi.mocked(getPagesMeta);
describe("usePagesMeta", () => {
  it("should return the number of pages", async () => {
    getPagesMetaMock.mockResolvedValue({
      data: {
        count: 1,
      },
      error: undefined,
    });

    const { result } = renderHook(() => usePagesMeta());

    await waitFor(() => {
      expect(result.current.numberOfPages).toEqual(1);
    });
  });
});
