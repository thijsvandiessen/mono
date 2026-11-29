// @vitest-environment happy-dom
import { describe, expect, it, vi } from "vitest";

import { renderWithIntl } from "../test-utils/renderWithIntl.js";
import { NotFound } from "./notFound.jsx";

vi.mock("@mono/next-js", () => {
  return {
    Link: vi.fn(({ href, onClick, className, children }) => (
      <a className={className} href={href} onClick={onClick}>
        {children}
      </a>
    )),
  };
});

describe("NotFound component", () => {
  it("shows all the data", () => {
    const { container } = renderWithIntl(<NotFound />);
    expect(container).toMatchSnapshot();
  });
});
