// @vitest-environment happy-dom
import type { Logger } from "@mono/utils";
import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { renderWithIntl } from "../test-utils/renderWithIntl.js";
import { ErrorMessage } from "./errorMessage.js";

const fakeLogger = (): Logger => ({ error: vi.fn(), warn: vi.fn(), info: vi.fn() });

describe("ErrorMessage", () => {
  it("logs the error", () => {
    const logger = fakeLogger();
    const error = new Error("boom");

    renderWithIntl(<ErrorMessage error={error} reset={vi.fn()} logger={logger} />);

    expect(logger.error).toHaveBeenCalledExactlyOnceWith(error);
  });

  it("shows the reference of a server error", () => {
    const error = Object.assign(new Error("boom"), { digest: "123456" });

    renderWithIntl(<ErrorMessage error={error} reset={vi.fn()} logger={fakeLogger()} />);

    expect(screen.getByText("Foutcode: 123456")).toBeInTheDocument();
  });

  it("shows no reference for an error without a digest", () => {
    renderWithIntl(
      <ErrorMessage error={new Error("boom")} reset={vi.fn()} logger={fakeLogger()} />,
    );

    expect(screen.queryByText(/Foutcode/)).not.toBeInTheDocument();
  });

  it("retries when the button is pressed", () => {
    const reset = vi.fn();

    renderWithIntl(<ErrorMessage error={new Error("boom")} reset={reset} logger={fakeLogger()} />);
    fireEvent.click(screen.getByRole("button", { name: "Probeer opnieuw" }));

    expect(reset).toHaveBeenCalledOnce();
  });
});
