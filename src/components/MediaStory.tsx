import type { MouseEvent } from "react";
import { track } from "../analytics";
import type { MediaStory as MediaStoryContent } from "../types";

interface MediaStoryCardProps {
  readonly story: MediaStoryContent;
  readonly onOpen: (story: MediaStoryContent, trigger: HTMLButtonElement) => void;
  readonly source?: "home" | "project";
}

export function formatDuration(durationSeconds: number): string {
  const minutes = Math.floor(durationSeconds / 60);
  const seconds = String(durationSeconds % 60).padStart(2, "0");
  return `${minutes}:${seconds}`;
}

export function MediaStoryCard({ story, onOpen, source = "home" }: MediaStoryCardProps) {
  function open(event: MouseEvent<HTMLButtonElement>) {
    track({ name: "story_open", storyId: story.id, source });
    onOpen(story, event.currentTarget);
  }

  return (
    <article className="media-story-card" data-accent={story.accent}>
      <div className="story-visual">
        {story.assets.posterSrc ? (
          <img
            src={story.assets.posterSrc}
            alt=""
            width="1280"
            height="720"
            loading="lazy"
            decoding="async"
          />
        ) : (
          <div className="story-placeholder" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
        )}
        <span className="story-duration">{formatDuration(story.durationSeconds)}</span>
      </div>
      <div className="story-copy">
        <p className="story-context">{story.context}</p>
        <h3>{story.title}</h3>
        <p>{story.summary}</p>
        <div className="story-actions">
          <button
            className="story-open"
            type="button"
            aria-label={`Open story: ${story.title}`}
            onClick={open}
          >
            {story.assets.state === "ready" ? "Play story" : "Open transcript preview"}
          </button>
          <a href={`/stories/${story.slug}/`}>Open shareable story page</a>
        </div>
        {story.assets.state !== "ready" ? (
          <small className="review-state">
            Footage awaits source access and editorial clearance.
          </small>
        ) : null}
      </div>
    </article>
  );
}
