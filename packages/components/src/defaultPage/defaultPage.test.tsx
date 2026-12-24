// @vitest-environment happy-dom
import { getPage } from "@mono/data";
import { resolvedComponent } from "@mono/utils";
import { describe, expect, it, vi } from "vitest";

import { renderWithIntl } from "../test-utils/renderWithIntl.js";
import { DefaultPage, type Props } from "./defaultPage.js";

vi.mock("../navigation/index.js", async () => {
  const originalModule =
    await vi.importActual<typeof import("../navigation/index.js")>("../navigation/index.js");
  return {
    ...originalModule,
    Navigation: vi.fn(() => <div>[Navigation]</div>),
  };
});

vi.mock("@mono/data", () => ({
  getPage: vi.fn(),
}));

const getPageMock = vi.mocked(getPage);

describe("Concert component", () => {
  it("shows all the data", async () => {
    getPageMock.mockResolvedValue({
      data: {
        __typename: "PageRecord",
        title: "title",
        slug: "contact",
        _createdAt: "some date time string",
        _updatedAt: "some date time string",
        _firstPublishedAt: "some date time string",
        _publishedAt: "some date time string",
        id: "unique-id",
        content: [],
      },
      error: undefined,
    });

    const Resolved = await resolvedComponent<Props>(DefaultPage, {
      slug: "contact",
    });

    const { container } = renderWithIntl(<Resolved />);

    expect(container).toMatchSnapshot();
  });

  it("fails when the CMS can't be reached, so the last good page stays cached", async () => {
    getPageMock.mockResolvedValue({ data: null, error: new Error("CMS is down") });

    await expect(DefaultPage({ slug: "contact" })).rejects.toThrow("Loading page contact failed");
  });

  it("is not found when the CMS has no such page", async () => {
    getPageMock.mockResolvedValue({ data: null, error: undefined });

    await expect(DefaultPage({ slug: "unknown" })).rejects.toThrow("NEXT_HTTP_ERROR_FALLBACK;404");
  });
});
