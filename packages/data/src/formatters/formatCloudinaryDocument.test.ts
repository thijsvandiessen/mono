import { describe, expect, it } from "vitest";

import type { CloudinaryAsset } from "../types/image.schema.js";
import { formatCloudinaryDocument } from "./formatCloudinaryDocument.js";

const pdf: CloudinaryAsset = {
  id: "abc123",
  public_id: "documents/annual-report",
  version: 1_700_000_000,
  format: "pdf",
  bytes: 2048,
  secure_url:
    "https://res.cloudinary.com/demo/image/upload/v1700000000/documents/annual-report.pdf",
};

describe("formatCloudinaryDocument", () => {
  it("formats a pdf and names it after the last segment of its public id", () => {
    expect(formatCloudinaryDocument(pdf)).toEqual({
      id: "v1700000000/abc123",
      name: "annual-report",
      url: pdf.secure_url,
      bytes: 2048,
    });
  });

  it("prefers the display name, then the original file name", () => {
    expect(
      formatCloudinaryDocument({ ...pdf, display_name: "Annual report", original_filename: "ar" })
        ?.name,
    ).toBe("Annual report");
    expect(formatCloudinaryDocument({ ...pdf, original_filename: "ar-2026" })?.name).toBe(
      "ar-2026",
    );
  });

  it("returns nothing for files that are not pdfs", () => {
    expect(formatCloudinaryDocument({ ...pdf, format: "png" })).toBeUndefined();
  });

  it("returns nothing without an asset", () => {
    expect(formatCloudinaryDocument(undefined)).toBeUndefined();
  });
});
