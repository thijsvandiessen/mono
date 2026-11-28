import { render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { mockMenuData } from "./mocks/mockMenuData.js";
import { Navigation } from "./navigation.js";

vi.mock("../mobileMenu/index.js", () => ({
  __esModule: true,
  MobileMenu: () => <nav>[MobileMenu]</nav>,
}));

vi.mock("../navigationItem/index.js", () => ({
  __esModule: true,
  NavigationItem: () => <li>[NavigationItem]</li>,
}));

vi.mock("../navigationSubMenu/index.js", () => ({
  __esModule: true,
  NavigationSubMenu: () => <li>[NavigationSubMenu]</li>,
}));

vi.mock("@mono/data", async () => {
  const originalModule = await vi.importActual<typeof import("@mono/data")>("@mono/data");
  return {
    __esModule: true,
    ...originalModule,
    client: vi.fn(),
    getGeneralInfo: vi.fn(),
    getSiteMetadata: vi.fn(() => ({
      metadata: {
        title: "",
        description: "Default description",
        base_url: "https://example.com",
      },
      error: undefined,
    })),
  };
});

describe("Concert component", () => {
  it("shows all the data", () => {
    const { container } = render(<Navigation data={mockMenuData} />);

    expect(container).toMatchSnapshot();
  });
});
