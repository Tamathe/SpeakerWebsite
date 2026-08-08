import { useEffect, useRef, useState } from "react";
import type { HeroMediaContent } from "../types";
import { useMediaPreferences } from "../hooks/useMediaPreferences";

interface HeroMediaProps {
  readonly asset: HeroMediaContent;
  readonly paused: boolean;
}

export function HeroMedia({ asset, paused }: HeroMediaProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoFailed, setVideoFailed] = useState(false);
  const { allowAutoplay } = useMediaPreferences();
  const canRenderVideo = asset.state === "ready" && allowAutoplay && !videoFailed;
  const showPoster = asset.state === "ready" && !canRenderVideo;

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (paused) {
      video.pause();
      return;
    }

    if (allowAutoplay) {
      void video.play().catch(() => setVideoFailed(true));
    }
  }, [allowAutoplay, paused]);

  return (
    <div className="hero-media" data-state={asset.state}>
      {showPoster ? (
        <img className="hero-media-poster" src={asset.posterSrc} alt={asset.label} />
      ) : (
        <div className="hero-media-static" role="img" aria-label={asset.fallback}>
          <span className="signal-line signal-line-a" />
          <span className="signal-line signal-line-b" />
          <span className="signal-line signal-line-c" />
          <span className="signal-point signal-point-a" />
          <span className="signal-point signal-point-b" />
          <span className="signal-point signal-point-c" />
          <div className="hero-media-index" aria-hidden="true">
            <span>38.200° N</span>
            <span>84.877° W</span>
            <span>KY / FIELD 01</span>
          </div>
        </div>
      )}
      {canRenderVideo ? (
        <video
          ref={videoRef}
          data-testid="hero-video"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster={asset.posterSrc}
          onError={() => setVideoFailed(true)}
          aria-label={asset.label}
        >
          <source src={asset.videoSrc} type="video/mp4" />
        </video>
      ) : null}
      <p className="hero-media-status">
        <span aria-hidden="true" />
        {asset.label}
      </p>
    </div>
  );
}
