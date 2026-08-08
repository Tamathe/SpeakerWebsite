import { useCallback, useState } from "react";
import type { MediaStory } from "../types";
import { MediaDialog } from "./MediaDialog";
import { MediaStoryCard } from "./MediaStory";

interface MediaGalleryProps {
  readonly stories: readonly MediaStory[];
  readonly onOpenChange: (open: boolean) => void;
  readonly source?: "home" | "project";
  readonly withHeading?: boolean;
}

export function MediaGallery({
  stories,
  onOpenChange,
  source = "home",
  withHeading = true,
}: MediaGalleryProps) {
  const [activeStory, setActiveStory] = useState<MediaStory | null>(null);
  const [invoker, setInvoker] = useState<HTMLButtonElement | null>(null);

  const open = useCallback(
    (story: MediaStory, trigger: HTMLButtonElement) => {
      setActiveStory(story);
      setInvoker(trigger);
      onOpenChange(true);
    },
    [onOpenChange],
  );

  const close = useCallback(() => {
    setActiveStory(null);
    onOpenChange(false);
    window.requestAnimationFrame(() => invoker?.focus());
  }, [invoker, onOpenChange]);

  return (
    <section className="section stories-section" id={withHeading ? "stories" : undefined}>
      {withHeading ? (
        <div className="section-intro section-intro-wide">
          <p className="kicker">Short stories from the field</p>
          <h2>See the work in the places where it has to function.</h2>
          <p>
            Documentary excerpts connect the project record to the people, places, and
            implementation choices behind it. Every story includes captions and a plain-text
            transcript.
          </p>
        </div>
      ) : null}
      <div className="media-story-grid">
        {stories.map((story) => (
          <MediaStoryCard story={story} onOpen={open} source={source} key={story.id} />
        ))}
      </div>
      {activeStory ? <MediaDialog story={activeStory} onRequestClose={close} /> : null}
    </section>
  );
}
