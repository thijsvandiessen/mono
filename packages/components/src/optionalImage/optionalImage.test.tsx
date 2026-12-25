// @vitest-environment happy-dom
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { OptionalImage } from "./optionalImage.jsx";

vi.mock("@mono/next-js", () => ({
  Image: ({ src, alt, onError }: { src: string; alt: string; onError: () => void }) => (
    <img src={src} alt={alt} onError={onError} />
  ),
}));

/* The test DOM does not load images, so say whether the browser is done with it. */
const setComplete = (isComplete: boolean) =>
  vi.spyOn(HTMLImageElement.prototype, "complete", "get").mockReturnValue(isComplete);

const image = <OptionalImage containerClassName="frame" src="/poster" alt="Poster" />;

describe("OptionalImage", () => {
  it("disappears with its container when the image can't be loaded", () => {
    setComplete(false);
    const { container } = render(image);
    expect(container.querySelector(".frame")).toBeInTheDocument();

    fireEvent.error(screen.getByRole("img", { name: "Poster" }));

    expect(container).toBeEmptyDOMElement();
  });

  it("disappears when the image had already failed before React was ready", () => {
    setComplete(true);
    expect(render(image).container).toBeEmptyDOMElement();
  });
});
