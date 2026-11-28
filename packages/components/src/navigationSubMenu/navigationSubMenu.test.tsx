import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { NavigationSubMenu } from "./index.js";
import { mockData } from "./mocks/mockData.js";

vi.mock("../navigationSubMenuItem/index.js", () => ({
  __esModule: true,
  NavigationSubMenuItem: () => <li>[NavigationSubMenuItem]</li>,
}));

vi.mock("@mono/next-js", () => {
  return {
    _esModule: true,
    Link: vi.fn(({ href, onClick, className, children }) => (
      <a className={className} href={href} onClick={onClick}>
        {children}
      </a>
    )),
  };
});

vi.mock("@mono/hooks", () => ({
  __esModule: true,
  useEscapeKey: vi.fn(),
  useOutsideClick: vi.fn(),
}));

describe("navigationSubMenu", () => {
  afterEach(cleanup);

  it("should render a button", () => {
    const { container } = render(
      <NavigationSubMenu label="root label" item={JSON.stringify(mockData)} />,
    );

    expect(screen.getByRole("button", { name: "root label" })).toBeVisible();
    expect(container).toMatchSnapshot();
  });

  describe("opening", () => {
    afterEach(() => {
      vi.useRealTimers();
    });

    const renderMenu = () => {
      render(<NavigationSubMenu label="root label" item={JSON.stringify(mockData)} />);
      const button = screen.getByRole("button", { name: "root label" });
      // The <li> wrapping the button receives the pointer events.
      return { button, menu: button.parentElement as HTMLElement };
    };

    it("opens when a mouse hovers it and closes shortly after it leaves", () => {
      vi.useFakeTimers();
      const { button, menu } = renderMenu();

      fireEvent.pointerEnter(menu, { pointerType: "mouse" });
      expect(button).toHaveAttribute("aria-expanded", "true");
      expect(screen.getByRole("list")).toBeVisible();

      fireEvent.pointerLeave(menu, { pointerType: "mouse" });
      expect(screen.getByRole("list")).toBeVisible();

      act(() => {
        vi.advanceTimersByTime(200);
      });
      expect(button).toHaveAttribute("aria-expanded", "false");
      expect(screen.queryByRole("list")).not.toBeInTheDocument();
    });

    it("stays open when the mouse comes back within the grace period", () => {
      vi.useFakeTimers();
      const { menu } = renderMenu();

      fireEvent.pointerEnter(menu, { pointerType: "mouse" });
      fireEvent.pointerLeave(menu, { pointerType: "mouse" });
      fireEvent.pointerEnter(menu, { pointerType: "mouse" });
      act(() => {
        vi.advanceTimersByTime(500);
      });

      expect(screen.getByRole("list")).toBeVisible();
    });

    it("keeps a hover-opened menu open when it is clicked", () => {
      vi.useFakeTimers();
      const { button, menu } = renderMenu();

      fireEvent.pointerEnter(menu, { pointerType: "mouse" });
      fireEvent.click(button);
      fireEvent.pointerLeave(menu, { pointerType: "mouse" });
      act(() => {
        vi.advanceTimersByTime(500);
      });

      expect(button).toHaveAttribute("aria-expanded", "true");

      fireEvent.click(button);
      expect(button).toHaveAttribute("aria-expanded", "false");
    });

    it("ignores hover from touch, which opens and closes with a tap", () => {
      const { button, menu } = renderMenu();

      fireEvent.pointerEnter(menu, { pointerType: "touch" });
      expect(button).toHaveAttribute("aria-expanded", "false");

      fireEvent.click(button);
      expect(button).toHaveAttribute("aria-expanded", "true");

      fireEvent.click(button);
      expect(button).toHaveAttribute("aria-expanded", "false");
    });
  });
});
