import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { HeroMedia } from "../../src/components/HeroMedia";
import { MediaDialog } from "../../src/components/MediaDialog";
import { siteContent } from "../../src/content";
import type { HeroMediaContent, MediaStory } from "../../src/types";

describe("media fallbacks", () => {
  it("keeps the hero meaningful without a cleared video", () => {
    render(<HeroMedia asset={siteContent.heroMedia} paused={false} />);
    expect(screen.getByRole("img", { name: siteContent.heroMedia.fallback })).toBeVisible();
    expect(screen.queryByTestId("hero-video")).not.toBeInTheDocument();
    expect(screen.getByText(siteContent.heroMedia.label)).toBeVisible();
  });

  it("opens an inline transcript when story media is unavailable", async () => {
    const user = userEvent.setup();
    const close = vi.fn();
    const story = siteContent.mediaStories[0];
    if (!story) throw new Error("Expected a media story fixture.");
    render(<MediaDialog story={story} onRequestClose={close} />);

    expect(screen.getByText("Transcript-first preview")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Show transcript" }));
    expect(screen.getByText(story.transcript[0] || "missing transcript")).toBeVisible();
    expect(screen.getByRole("button", { name: "Hide transcript" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
  });

  it("uses the poster before media preferences are known or autoplay is inappropriate", () => {
    const originalMatchMedia = window.matchMedia;
    window.matchMedia = vi.fn().mockImplementation(
      (query: string): MediaQueryList =>
        ({
          matches: query.includes("prefers-reduced-motion"),
          media: query,
          onchange: null,
          addEventListener: vi.fn(),
          removeEventListener: vi.fn(),
          addListener: vi.fn(),
          removeListener: vi.fn(),
          dispatchEvent: vi.fn(),
        }) as MediaQueryList,
    );
    const asset: HeroMediaContent = {
      state: "ready",
      videoSrc: "/media/hero.mp4",
      posterSrc: "/media/hero.jpg",
      label: "Approved documentary poster",
      fallback: "Signal fallback",
    };
    render(<HeroMedia asset={asset} paused={false} />);
    expect(screen.getByRole("img", { name: asset.label })).toHaveAttribute(
      "src",
      asset.posterSrc,
    );
    expect(screen.queryByTestId("hero-video")).not.toBeInTheDocument();
    window.matchMedia = originalMatchMedia;
  });

  it("falls back to the approved story poster after a playback error", () => {
    const base = siteContent.mediaStories[0];
    if (!base) throw new Error("Expected a media story fixture.");
    const story: MediaStory = {
      ...base,
      assets: {
        state: "ready",
        videoSrc: "/media/story.mp4",
        posterSrc: "/media/story.jpg",
        captionsSrc: "/media/story.vtt",
        transcriptSrc: "/media/story.txt",
      },
    };
    render(<MediaDialog story={story} onRequestClose={() => undefined} />);
    const video = document.querySelector("video");
    if (!video) throw new Error("Expected video element.");
    fireEvent.error(video);
    expect(document.querySelector('img[src="/media/story.jpg"]')).toBeInTheDocument();
    expect(screen.getByText("Transcript-first preview")).toBeVisible();
  });
});
