import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { createServer } from "vite";

const server = await createServer({
  appType: "custom",
  configFile: false,
  logLevel: "error",
  optimizeDeps: { noDiscovery: true },
  server: { hmr: false, middlewareMode: true },
});

let reviewContent;
try {
  ({ content: reviewContent } = await server.ssrLoadModule("/src/content.review.ts"));
} finally {
  await server.close();
}

const approvedStories = reviewContent.mediaStories.filter(
  (story) =>
    story.publication === "approved" &&
    story.rights === "approved" &&
    story.transcriptReview === "approved" &&
    story.assets.state === "ready" &&
    story.seo.noindex !== true,
);
const approvedNotes = reviewContent.notes.filter(
  (note) =>
    note.publication === "approved" &&
    Boolean(note.publishedAt) &&
    note.seo.noindex !== true,
);
const approvedTalks = reviewContent.talks.filter((talk) => talk.publication === "approved");
const approvedProjects = reviewContent.projects.filter(
  (project) =>
    project.publication === "approved" &&
    project.seo.noindex !== true &&
    project.evidence.some((item) => item.state === "externally-verified"),
);
const projectIds = new Set(approvedProjects.map(({ id }) => id));
const storyIds = new Set(approvedStories.map(({ id }) => id));
const noteIds = new Set(approvedNotes.map(({ id }) => id));
const talkIds = new Set(approvedTalks.map(({ id }) => id));

const publicContent = {
  ...reviewContent,
  site: {
    ...reviewContent.site,
    defaultOrigin: process.env.SITE_ORIGIN || reviewContent.site.defaultOrigin,
  },
  heroMedia:
    reviewContent.heroMedia.state === "ready"
      ? reviewContent.heroMedia
      : {
          state: "source-offline",
          label: "Healthcare AI signal field",
          fallback:
            "An abstract signal map connecting healthcare, education, public infrastructure, and clinical reasoning.",
        },
  signalNodes: reviewContent.signalNodes.filter((node) => projectIds.has(node.projectId)),
  projects: approvedProjects.map((project) => ({
    ...project,
    evidence: project.evidence.filter((item) => item.state === "externally-verified"),
    storyIds: project.storyIds.filter((id) => storyIds.has(id)),
    talkIds: project.talkIds.filter((id) => talkIds.has(id)),
    noteIds: project.noteIds.filter((id) => noteIds.has(id)),
    openQuestions: [],
  })),
  mediaStories: approvedStories,
  talks: approvedTalks,
  notes: approvedNotes,
  organizer: {
    ...reviewContent.organizer,
    topics: reviewContent.organizer.topics.filter(
      (topic) => topic.publication === "approved",
    ),
    resources: reviewContent.organizer.resources.filter(
      (resource) => resource.publication === "approved",
    ),
  },
};

const excluded = {
  projects: reviewContent.projects
    .filter(({ id }) => !projectIds.has(id))
    .map(({ id, title, publication }) => ({ id, title, publication })),
  stories: reviewContent.mediaStories
    .filter(({ id }) => !storyIds.has(id))
    .map(({ id, title, publication, rights, transcriptReview }) => ({
      id,
      title,
      publication,
      rights,
      transcriptReview,
    })),
  notes: reviewContent.notes
    .filter(({ id }) => !noteIds.has(id))
    .map(({ id, title, publication }) => ({ id, title, publication })),
  talks: reviewContent.talks
    .filter(({ id }) => !talkIds.has(id))
    .map(({ id, title, publication }) => ({ id, title, publication })),
  resources: reviewContent.organizer.resources
    .filter(({ publication }) => publication !== "approved")
    .map(({ id, label, publication }) => ({ id, label, publication })),
};

const generatedRoot = join(process.cwd(), ".generated");
await mkdir(generatedRoot, { recursive: true });
await writeFile(
  join(generatedRoot, "content.public.ts"),
  [
    'import type { SiteContent } from "../src/types";',
    "",
    `export const content = ${JSON.stringify(publicContent, null, 2)} as const satisfies SiteContent;`,
    "",
  ].join("\n"),
  "utf8",
);
await writeFile(
  join(generatedRoot, "public-content-audit.json"),
  `${JSON.stringify(
    {
      generatedAt: new Date().toISOString(),
      included: {
        projects: [...projectIds],
        stories: [...storyIds],
        notes: [...noteIds],
        talks: [...talkIds],
      },
      excluded,
    },
    null,
    2,
  )}\n`,
  "utf8",
);

console.log(
  `Generated public content: ${projectIds.size} projects, ${storyIds.size} stories, ${noteIds.size} notes, ${talkIds.size} talks.`,
);
