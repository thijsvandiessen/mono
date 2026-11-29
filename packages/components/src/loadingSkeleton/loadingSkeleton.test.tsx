// @vitest-environment happy-dom
import { render } from "@testing-library/react";
import React from "react";
import { describe, expect, it } from "vitest";

import { LoadingSkeleton } from "./loadingSkeleton.jsx";

describe("Loading skeleton component", () => {
  it("should render", () => {
    const { container } = render(<LoadingSkeleton />);
    expect(container).toMatchSnapshot();
  });
});
