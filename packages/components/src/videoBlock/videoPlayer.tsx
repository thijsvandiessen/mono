"use client";

import type { VideoFragment } from "@mono/data";
import { Image } from "@mono/next-js";
import { useCallback, useState } from "react";

import { VideoPlaceholder } from "../videoPlaceholder/index.js";

import visuallyHidden from "../styles/visuallyHidden.module.css";
import styles from "./styles.module.css";

type Props = {
  video: NonNullable<VideoFragment["media"]>;
  /** The player's URL, built on the server. */
  src: string;
  /** The thumbnail from the CMS. */
  thumbnail?: { url: string; width?: number; height?: number };
  /** The video provider's own thumbnail, for a video without one in the CMS. */
  fallbackThumbnailUrl?: string;
  autoplay?: boolean;
  aspectRatio?: string;
};

export const VideoPlayer = ({
  video,
  src,
  thumbnail,
  fallbackThumbnailUrl,
  autoplay,
  aspectRatio,
}: Props) => {
  const [hasPlayed, setHasPlayed] = useState(autoplay);

  const toggleVideoPlay = useCallback(() => {
    if (!hasPlayed) {
      setHasPlayed(true);
    }
  }, [hasPlayed]);

  const handlePlayButtonClick = useCallback(() => {
    toggleVideoPlay();
  }, [toggleVideoPlay]);

  return (
    <VideoPlaceholder
      renderPlayButton={!hasPlayed}
      showPlayIcon
      onPlayButtonClick={handlePlayButtonClick}
      aspectRatio={aspectRatio}
    >
      <figure className={styles.iframeContainer}>
        {!hasPlayed && thumbnail && (
          <Image
            src={thumbnail.url}
            width={thumbnail.width}
            height={thumbnail.height}
            className={styles.thumbnail}
            alt=""
          />
        )}

        {!hasPlayed && fallbackThumbnailUrl && (
          // Domain of the video thumbnailUrl is unknown so we use an
          // img tag if the thumbnail is not defined
          <Image src={fallbackThumbnailUrl} className={styles.thumbnail} alt="" loading="lazy" />
        )}

        {hasPlayed && (
          // The YouTube and Vimeo players need both allow-scripts and
          // allow-same-origin, which defeats a sandbox.
          // oxlint-disable-next-line react/iframe-missing-sandbox
          <iframe
            className={styles.iframe}
            title={video.title ?? undefined}
            src={src}
            allowFullScreen
            allow="autoplay"
          />
        )}
        <figcaption className={visuallyHidden.visuallyHidden}>{video.title}</figcaption>
      </figure>
    </VideoPlaceholder>
  );
};
