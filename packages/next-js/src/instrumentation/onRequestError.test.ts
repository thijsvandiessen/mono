import type { Logger } from "@mono/utils";
import { describe, expect, it, vi } from "vitest";

import { createOnRequestError } from "./onRequestError.js";

const request = { path: "/concerten/a-concert", method: "GET", headers: { cookie: "secret" } };
const context = {
  routerKind: "App Router",
  routePath: "/concerten/[slug]",
  routeType: "render",
  renderSource: "react-server-components",
  revalidateReason: undefined,
} as const;

describe("onRequestError", () => {
  it("logs the error with its digest and route, without the request headers", async () => {
    const logger: Logger = { error: vi.fn(), warn: vi.fn(), info: vi.fn() };
    const error = Object.assign(new Error("boom"), { digest: "123456" });

    await createOnRequestError({ logger })(error, request, context);

    expect(logger.error).toHaveBeenCalledExactlyOnceWith("Request failed", {
      message: "boom",
      digest: "123456",
      method: "GET",
      path: "/concerten/a-concert",
      routePath: "/concerten/[slug]",
      routeType: "render",
      renderSource: "react-server-components",
      revalidateReason: undefined,
    });
    expect(JSON.stringify(vi.mocked(logger.error).mock.calls)).not.toContain("secret");
  });

  it("logs a thrown value that is not an Error", async () => {
    const logger: Logger = { error: vi.fn(), warn: vi.fn(), info: vi.fn() };

    await createOnRequestError({ logger })("plain string", request, context);

    expect(logger.error).toHaveBeenCalledWith(
      "Request failed",
      expect.objectContaining({ message: "plain string", digest: undefined }),
    );
  });
});
