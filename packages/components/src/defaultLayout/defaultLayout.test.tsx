// @vitest-environment happy-dom
import { render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { mockMenuData } from "../navigation/mocks/mockMenuData.js";
import { DefaultLayout } from "./defaultLayout.jsx";

vi.mock("../navigation/index.js", () => {
  return {
    Navigation: vi.fn(() => <nav>[Navigation]</nav>),
  };
});

vi.mock("../footer/index.js", () => {
  return {
    Footer: vi.fn(() => <footer>[Footer]</footer>),
  };
});

describe("Default layout", () => {
  it("shows all the data", () => {
    const { container } = render(
      <DefaultLayout
        navigationData={mockMenuData}
        metadata={{
          title: "title",
          description: "description",
          base_url: "https://example.com",
          socials: [],
        }}
      >
        <div>main content</div>
      </DefaultLayout>,
    );
    expect(container).toMatchSnapshot();
  });
});
