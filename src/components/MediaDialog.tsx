import { useEffect, useRef, useState } from "react";
import { track } from "../analytics";
import type { MediaStory } from "../types";
import { formatDuration } from "./MediaStory";

interface MediaDialogProps {
  readonly story: MediaStory;
  readonly onRequestClose: () => void;
}

export function MediaDialog({ story, onRequestClose }: MediaDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const milestones = useRef(new Set<number>());
  const [transcriptOpen, setTranscriptOpen] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const mediaReady = story.assets.state === "ready" && !videoFailed;
  const isPublished =
    story.publication === "approved" &&
    story.rights === "approved" &&
    story.transcriptReview === "approved";

  useEffect(() => {
    const dialog = dialogRef.current;
    const video = videoRef.current;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();

    const handleCancel = (event: Event) => {
      event.preventDefault();
      onRequestClose();
    };
    const handleKeydown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onRequestClose();
      }
    };

    dialog.addEventListener("cancel", handleCancel);
    window.addEventListener("keydown", handleKeydown);
    return () => {
      dialog.removeEventListener("cancel", handleCancel);
      window.removeEventListener("keydown", handleKeydown);
      video?.pause();
    };
  }, [onRequestClose]);

  function toggleTranscript() {
    const open = !transcriptOpen;
    setTranscriptOpen(open);
    track({ name: "transcript_toggle", storyId: story.id, open });
  }

  function reportProgress() {
    const video = videoRef.current;
    if (!video || !Number.isFinite(video.duration) || video.duration <= 0) return;
    const percent = (video.currentTime / video.duration) * 100;
    for (const milestone of [25, 50, 75, 100] as const) {
      if (percent >= milestone && !milestones.current.has(milestone)) {
        milestones.current.add(milestone);
        track({ name: "story_progress", storyId: story.id, milestone });
      }
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="media-dialog"
      aria-labelledby={`dialog-${story.id}`}
      aria-describedby={`dialog-summary-${story.id}`}
    >
      <div className="dialog-shell">
        <button className="dialog-close" type="button" onClick={onRequestClose}>
          Close story
        </button>
        <div className="dialog-heading">
          <p>{story.context}</p>
          <h2 id={`dialog-${story.id}`}>{story.title}</h2>
          <span>{formatDuration(story.durationSeconds)}</span>
        </div>
        <p id={`dialog-summary-${story.id}`} className="dialog-summary">
          {story.summary}
        </p>
        {mediaReady ? (
          <video
            ref={videoRef}
            controls
            playsInline
            preload="metadata"
            poster={story.assets.posterSrc}
            onError={() => setVideoFailed(true)}
            onTimeUpdate={reportProgress}
          >
            <source src={story.assets.videoSrc} type="video/mp4" />
            <track
              kind="captions"
              src={story.assets.captionsSrc}
              srcLang="en"
              label="English"
              default
            />
          </video>
        ) : (
          <div className="dialog-media-fallback" data-accent={story.accent}>
            {story.assets.state === "ready" ? (
              <img src={story.assets.posterSrc} alt="" />
            ) : null}
            <span>{isPublished ? "Playback unavailable" : "Transcript-first preview"}</span>
            <p>
              {isPublished
                ? "The video could not be loaded. The reviewed transcript remains available below."
                : "The selected footage is not packaged in this local build. The story remains available below without requiring playback."}
            </p>
          </div>
        )}
        <button
          className="transcript-toggle"
          type="button"
          aria-expanded={transcriptOpen}
          aria-controls={`transcript-${story.id}`}
          onClick={toggleTranscript}
        >
          {transcriptOpen ? "Hide transcript" : "Show transcript"}
        </button>
        {transcriptOpen ? (
          <div className="story-transcript" id={`transcript-${story.id}`}>
            <p className="transcript-status">
              {story.transcriptReview === "approved"
                ? "Reviewed transcript"
                : "Editorial draft · verify wording against source audio before publication"}
            </p>
            {story.transcript.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        ) : null}
        <a className="text-link" href={`/stories/${story.slug}/`}>
          Open the shareable story page <span aria-hidden="true">→</span>
        </a>
      </div>
    </dialog>
  );
}
