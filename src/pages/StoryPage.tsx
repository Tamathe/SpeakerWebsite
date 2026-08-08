import { useState } from "react";
import { track } from "../analytics";
import { getProject } from "../content";
import type { MediaStory } from "../types";
import { formatDuration } from "../components/MediaStory";

interface StoryPageProps {
  readonly story: MediaStory;
}

export function StoryPage({ story }: StoryPageProps) {
  const [videoFailed, setVideoFailed] = useState(false);
  const mediaReady = story.assets.state === "ready" && !videoFailed;
  const isPublished =
    story.publication === "approved" &&
    story.rights === "approved" &&
    story.transcriptReview === "approved";

  return (
    <main id="main-content" className="story-page">
      <header>
        <a className="breadcrumb" href="/#stories">
          <span aria-hidden="true">←</span> Video stories
        </a>
        <p className="kicker">
          {isPublished ? "Published story" : "Transcript-first story"} /{" "}
          {formatDuration(story.durationSeconds)}
        </p>
        <h1>{story.title}</h1>
        <p>{story.summary}</p>
      </header>
      <section className="story-player" aria-label="Story media">
        {mediaReady ? (
          <video
            controls
            playsInline
            preload="metadata"
            poster={story.assets.posterSrc}
            onError={() => setVideoFailed(true)}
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
          <div className="story-page-fallback" data-accent={story.accent}>
            {story.assets.state === "ready" ? (
              <img src={story.assets.posterSrc} alt="" />
            ) : null}
            <span>
              {isPublished ? "Playback unavailable" : "Documentary layer pending"}
            </span>
            <p>
              {isPublished
                ? "The video could not be loaded. The reviewed transcript remains available below."
                : "Source footage is offline and reuse permission is unverified. The complete transcript preview remains available without playback."}
            </p>
          </div>
        )}
      </section>
      <article className="story-page-content">
        <aside>
          <strong>{story.context}</strong>
          <span>Selected range: {story.sourceRange}</span>
          <span>
            {isPublished ? "Transcript" : "Editorial transcript"}:{" "}
            {story.transcriptReview.replaceAll("-", " ")}
          </span>
        </aside>
        <div>
          <h2>Transcript</h2>
          {story.transcript.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          <p className="transcript-status">
            {story.transcriptReview === "approved"
              ? "Reviewed transcript."
              : "Verify this editorial draft against the source audio before publication."}
          </p>
        </div>
      </article>
      <section className="related-projects" aria-labelledby="story-projects-title">
        <p className="kicker">Related work</p>
        <h2 id="story-projects-title">Project records behind the story</h2>
        <div>
          {story.relatedProjectIds.map((id) => {
            const project = getProject(id);
            return (
              <a
                href={`/work/${project.slug}/`}
                key={project.id}
                onClick={() =>
                  track({ name: "project_open", projectId: project.id, source: "related" })
                }
              >
                <strong>{project.shortTitle}</strong>
                <span>{project.summary}</span>
              </a>
            );
          })}
        </div>
      </section>
    </main>
  );
}
