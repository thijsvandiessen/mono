import type { VideoFragment } from "@mono/data";
import { formatCloudinaryImage, isOfTypeCloudinaryAsset } from "@mono/data/utils";
import { type Logger, logger as defaultLogger } from "@mono/utils";

import { VideoPlayer } from "./videoPlayer.jsx";

type Props = {
  record: VideoFragment;
  autoplay?: boolean;
  aspectRatio?: string;
  /** Where to report an unsupported video provider. Defaults to the console. */
  logger?: Logger;
};

/* The player's URL, or an empty string for a provider it doesn't support. */
const playerUrl = (
  video: NonNullable<VideoFragment["media"]>,
  autoplay: boolean | undefined,
  logger: Logger,
) => {
  const binaryAutoplay = autoplay ? 1 : 0;
  switch (video.provider) {
    case "vimeo":
      return `https://player.vimeo.com/video/${video.providerUid}?autoplay=1&muted=${binaryAutoplay}&loop=${binaryAutoplay}`;
    case "youtube":
      return `https://www.youtube.com/embed/${
        video.providerUid
      }?autoplay=1&mute=${binaryAutoplay}&loop=${binaryAutoplay}&controls=${
        autoplay ? 0 : 1
      }&playlist=${video.providerUid}`;
    default:
      logger.error(`unsupported video provider: ${video.provider}`);
      return "";
  }
};

/*
 * Checks the thumbnail and builds the player's URL on the server, so the
 * validation library and the logger stay out of the client bundle. Only the
 * player itself runs in the browser.
 */
export const VideoBlock = ({ record, autoplay, aspectRatio, logger = defaultLogger }: Props) => {
  const { media: video, thumbnail } = record;
  if (!video) return null;

  const asset = formatCloudinaryImage(isOfTypeCloudinaryAsset(thumbnail) ? thumbnail : undefined);

  return (
    <VideoPlayer
      video={video}
      src={playerUrl(video, autoplay, logger)}
      thumbnail={asset && { url: asset.url, width: asset.width, height: asset.height }}
      fallbackThumbnailUrl={thumbnail ? undefined : (video.thumbnailUrl ?? undefined)}
      autoplay={autoplay}
      aspectRatio={aspectRatio}
    />
  );
};
