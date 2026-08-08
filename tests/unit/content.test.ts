import { describe, expect, it } from "vitest";
import { siteContent } from "../../src/content";

describe("content governance", () => {
  it("keeps ids and canonical paths unique", () => {
    const idGroups = [
      siteContent.projects.map(({ id }) => id),
      siteContent.mediaStories.map(({ id }) => id),
      siteContent.notes.map(({ id }) => id),
    ];
    const paths = [
      siteContent.site.seo.canonicalPath,
      siteContent.organizer.seo.canonicalPath,
      ...siteContent.projects.map(({ seo }) => seo.canonicalPath),
      ...siteContent.mediaStories.map(({ seo }) => seo.canonicalPath),
      ...siteContent.notes.map(({ seo }) => seo.canonicalPath),
    ];

    for (const ids of idGroups) expect(new Set(ids)).toHaveLength(ids.length);
    expect(new Set(paths)).toHaveLength(paths.length);
  });

  it("connects every signal to a project and transcript-first story", () => {
    for (const signal of siteContent.signalNodes) {
      expect(siteContent.projects.some(({ id }) => id === signal.projectId)).toBe(true);
      const story = siteContent.mediaStories.find(({ id }) => id === signal.mediaStoryId);
      expect(story).toBeDefined();
      expect(story?.transcript.length).toBeGreaterThan(0);
    }
  });

  it("does not publish unapproved footage or draft writing", () => {
    for (const story of siteContent.mediaStories) {
      expect(story.rights).not.toBe("approved");
      expect(story.assets.state).not.toBe("ready");
      expect(story.seo.noindex).toBe(true);
    }
    for (const note of siteContent.notes) {
      if (note.publication !== "approved") expect(note.seo.noindex).toBe(true);
    }
  });

  it("attaches HTTPS sources to externally verified evidence", () => {
    const externalEvidence = siteContent.projects.flatMap(({ evidence }) =>
      evidence.filter(({ state }) => state === "externally-verified"),
    );
    expect(externalEvidence.length).toBeGreaterThan(0);
    for (const item of externalEvidence) {
      expect(item.sourceUrl).toMatch(/^https:\/\//u);
      expect(item.verifiedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/u);
    }
  });
});
