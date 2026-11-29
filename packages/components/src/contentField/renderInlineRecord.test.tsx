import { afterEach, describe, expect, it, vi } from "vitest";

import { renderInlineRecord } from "./renderInlineRecord.js";

type Context = Parameters<typeof renderInlineRecord>[0];

const context = (record: object) => ({ record }) as unknown as Context;

describe("renderInlineRecord", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders a link for a page record", () => {
    const result = renderInlineRecord(
      context({ __typename: "PageRecord", id: "1", slug: "about", title: "About" }),
    );
    expect(result).not.toBeNull();
  });

  it("logs and renders nothing for an unknown record type", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const record = { __typename: "UnknownRecord", id: "1" };

    expect(renderInlineRecord(context(record))).toBeNull();
    expect(error).toHaveBeenCalledWith("renderInlineRecord: Unknown record type", record);
  });
});
