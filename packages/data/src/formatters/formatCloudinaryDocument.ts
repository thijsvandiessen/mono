import { z } from "zod";

import type { CloudinaryAsset } from "../types/image.schema.js";
import { getCloudinaryUrl, parseCloudinaryAsset } from "./formatCloudinaryImage.js";

interface Document {
  id: string;
  name?: string;
  url: string;
  bytes?: number;
}

const documentSchema = z.object({
  id: z.string(),
  name: z.string().optional(),
  url: z.string(),
  bytes: z.number().optional(),
});

// A readable file name: Cloudinary's display name or original file name when
// present, otherwise the last segment of the public id ("docs/report" -> "report").
const documentName = (asset: CloudinaryAsset): string | undefined =>
  asset.display_name ??
  asset.original_filename ??
  ((asset.public_id ?? asset.id)?.split("/").pop() || undefined);

export const formatCloudinaryDocument = (
  input: CloudinaryAsset | undefined,
): Document | undefined => {
  const document = parseCloudinaryAsset(input);
  if (!document?.id) return;
  if (!document.version) return;
  const url = getCloudinaryUrl(document);
  if (!url) return;
  if (document.format !== "pdf") return;
  return documentSchema.parse({
    id: `v${document.version}/${document.id}`,
    name: documentName(document),
    url,
    bytes: document.bytes,
  });
};
