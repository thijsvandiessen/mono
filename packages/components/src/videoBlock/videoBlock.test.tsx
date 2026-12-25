import type { VideoFragment } from "@mono/data";
import { describe, expect, it } from "vitest";

import { VideoBlock } from "./videoBlock.jsx";

const media = {
  provider: "youtube",
  providerUid: "abc123",
  title: "Live",
  url: "https://www.youtube.com/watch?v=abc123",
  thumbnailUrl: "https://i.ytimg.com/vi/abc123/hqdefault.jpg",
  width: 1280,
  height: 720,
};

const record: VideoFragment = {
  __typename: "VideoRecord",
  id: "video",
  title: "Live",
  thumbnail: null,
  media,
  _createdAt: "2026-01-01T12:00:00+01:00",
  _firstPublishedAt: "2026-01-01T12:00:00+01:00",
  _publishedAt: "2026-01-01T12:00:00+01:00",
  _updatedAt: "2026-01-01T12:00:00+01:00",
};

const playerProps = (overrides: Partial<VideoFragment>) =>
  VideoBlock({ record: { ...record, ...overrides } })?.props;

describe("VideoBlock", () => {
  it("passes the CMS thumbnail to the player, without the rest of the asset", () => {
    const props = playerProps({
      thumbnail: { url: "http://res.cloudinary.com/demo/a.jpg", width: 800, height: 450, bytes: 9 },
    });
    expect(props).toMatchObject({
      video: media,
      thumbnail: { url: "https://res.cloudinary.com/demo/a.jpg", width: 800, height: 450 },
      fallbackThumbnailUrl: undefined,
    });
    expect(props?.thumbnail).not.toHaveProperty("bytes");
  });

  it("falls back to the provider's thumbnail", () => {
    expect(playerProps({})).toMatchObject({
      thumbnail: undefined,
      fallbackThumbnailUrl: media.thumbnailUrl,
    });
  });

  it("shows no thumbnail when the CMS has an invalid one", () => {
    expect(playerProps({ thumbnail: { width: 800 } })).toMatchObject({
      thumbnail: undefined,
      fallbackThumbnailUrl: undefined,
    });
  });

  it("renders nothing without a video", () => {
    expect(VideoBlock({ record: { ...record, media: null } })).toBeNull();
  });
});
