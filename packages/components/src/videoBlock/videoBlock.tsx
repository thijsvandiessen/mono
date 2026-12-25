import type { VideoFragment } from "@mono/data";
import { formatCloudinaryImage, isOfTypeCloudinaryAsset } from "@mono/data/utils";

import { VideoPlayer } from "./videoPlayer.jsx";

type Props = {
  record: VideoFragment;
  autoplay?: boolean;
  aspectRatio?: string;
};

/*
 * Checks the thumbnail on the server, so the validation library stays out of
 * the client bundle. Only the player itself runs in the browser.
 */
export const VideoBlock = ({ record, autoplay, aspectRatio }: Props) => {
  const { media: video, thumbnail } = record;
  if (!video) return null;

  const asset = formatCloudinaryImage(isOfTypeCloudinaryAsset(thumbnail) ? thumbnail : undefined);

  return (
    <VideoPlayer
      video={video}
      thumbnail={asset && { url: asset.url, width: asset.width, height: asset.height }}
      fallbackThumbnailUrl={thumbnail ? undefined : (video.thumbnailUrl ?? undefined)}
      autoplay={autoplay}
      aspectRatio={aspectRatio}
    />
  );
};
