"use client";

import type { VideoFragment } from "@mono/data";
import { formatCloudinaryImage, isOfTypeCloudinaryAsset } from "@mono/data/utils";
import { Image } from "@mono/next-js";
import { type Logger, logger as defaultLogger } from "@mono/utils";
import { useCallback, useState } from "react";

import { VideoPlaceholder } from "../videoPlaceholder/index.js";

import visuallyHidden from "../styles/visuallyHidden.module.css";
import styles from "./styles.module.css";

type Props = {
  record: VideoFragment;
  autoplay?: boolean;
  aspectRatio?: string;
  /** Where to report an unsupported video provider. Defaults to the console. */
  logger?: Logger;
};

export const VideoBlock = ({ record, autoplay, aspectRatio, logger = defaultLogger }: Props) => {
  const [hasPlayed, setHasPlayed] = useState(autoplay);
  const binaryAutoplay = autoplay ? 1 : 0;
  const { media: video, thumbnail } = record;

  const toggleVideoPlay = useCallback(() => {
    if (!hasPlayed) {
      setHasPlayed(true);
    }
  }, [hasPlayed]);

  const handlePlayButtonClick = useCallback(() => {
    toggleVideoPlay();
  }, [toggleVideoPlay]);

  if (!video) {
    return null;
  }

  const asset = formatCloudinaryImage(isOfTypeCloudinaryAsset(thumbnail) ? thumbnail : undefined);

  const videoUrl = () => {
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

  return (
    <VideoPlaceholder
      renderPlayButton={!hasPlayed}
      showPlayIcon
      onPlayButtonClick={handlePlayButtonClick}
      aspectRatio={aspectRatio}
    >
      <figure className={styles.iframeContainer}>
        {!hasPlayed && asset && (
          <Image
            src={asset.url}
            width={asset.width}
            height={asset.height}
            className={styles.thumbnail}
            alt=""
          />
        )}

        {!hasPlayed && !thumbnail && video.thumbnailUrl && (
          // Domain of the video thumbnailUrl is unknown so we use an
          // img tag if the thumbnail is not defined
          <Image src={video.thumbnailUrl} className={styles.thumbnail} alt="" loading="lazy" />
        )}

        {hasPlayed && (
          // The YouTube and Vimeo players need both allow-scripts and
          // allow-same-origin, which defeats a sandbox.
          // oxlint-disable-next-line react/iframe-missing-sandbox
          <iframe
            className={styles.iframe}
            title={video.title ?? undefined}
            src={videoUrl()}
            allowFullScreen
            allow="autoplay"
          />
        )}
        <figcaption className={visuallyHidden.visuallyHidden}>{video.title}</figcaption>
      </figure>
    </VideoPlaceholder>
  );
};
