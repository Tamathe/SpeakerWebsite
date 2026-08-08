import { getNoteBySlug, getProjectBySlug, getStoryBySlug, siteContent } from "./content";
import type { NoteItem, Project, RoutePath, SeoMetadata, MediaStory } from "./types";

export type RouteMatch =
  | { readonly kind: "home"; readonly seo: SeoMetadata }
  | { readonly kind: "project"; readonly project: Project; readonly seo: SeoMetadata }
  | { readonly kind: "notes"; readonly seo: SeoMetadata }
  | { readonly kind: "note"; readonly note: NoteItem; readonly seo: SeoMetadata }
  | { readonly kind: "speaking"; readonly seo: SeoMetadata }
  | { readonly kind: "story"; readonly story: MediaStory; readonly seo: SeoMetadata }
  | { readonly kind: "not-found"; readonly seo: SeoMetadata };

const notesSeo: SeoMetadata = {
  title: "Field Notes | Tama Thé",
  description:
    "Field notes on healthcare AI implementation, cancer screening, AI literacy, and clinical judgment.",
  canonicalPath: "/notes/",
  updatedAt: "2026-08-08",
  image: "/og.png",
  noindex: !siteContent.notes.some(
    (note) =>
      note.publication === "approved" && Boolean(note.publishedAt) && !note.seo.noindex,
  ),
  type: "website",
};

const notFoundSeo: SeoMetadata = {
  title: "Page Not Found | Tama Thé",
  description: "The requested page could not be found.",
  canonicalPath: "/",
  updatedAt: "2026-08-08",
  noindex: true,
  type: "website",
};

export function normalizePath(input: string): string {
  const withoutQuery = input.split(/[?#]/u, 1)[0] || "/";
  if (withoutQuery === "/") return "/";
  return withoutQuery.endsWith("/") ? withoutQuery : `${withoutQuery}/`;
}

export function resolveRoute(input: string): RouteMatch {
  const path = normalizePath(input);

  if (path === "/") return { kind: "home", seo: siteContent.site.seo };
  if (path === "/notes/" && siteContent.notes.length > 0) {
    return { kind: "notes", seo: notesSeo };
  }
  if (path === "/speaking/") {
    return { kind: "speaking", seo: siteContent.organizer.seo };
  }

  const projectMatch = /^\/work\/([^/]+)\/$/u.exec(path);
  if (projectMatch?.[1]) {
    const project = getProjectBySlug(projectMatch[1]);
    if (project) return { kind: "project", project, seo: project.seo };
  }

  const noteMatch = /^\/notes\/([^/]+)\/$/u.exec(path);
  if (noteMatch?.[1]) {
    const note = getNoteBySlug(noteMatch[1]);
    if (note) return { kind: "note", note, seo: note.seo };
  }

  const storyMatch = /^\/stories\/([^/]+)\/$/u.exec(path);
  if (storyMatch?.[1]) {
    const story = getStoryBySlug(storyMatch[1]);
    if (story) return { kind: "story", story, seo: story.seo };
  }

  return { kind: "not-found", seo: notFoundSeo };
}

export const allRoutes: readonly RoutePath[] = [
  "/",
  ...(siteContent.notes.length > 0 ? (["/notes/"] as const) : []),
  "/speaking/",
  ...siteContent.projects.map((project) => project.seo.canonicalPath),
  ...siteContent.notes.map((note) => note.seo.canonicalPath),
  ...siteContent.mediaStories.map((story) => story.seo.canonicalPath),
];

export const publicRoutes: readonly RoutePath[] = allRoutes.filter((path) => {
  const match = resolveRoute(path);
  return match.kind !== "not-found" && match.seo.noindex !== true;
});

export function getStructuredData(match: RouteMatch, origin: string): object | undefined {
  const absolute = (path: string) => new URL(path, origin).toString();

  if (match.kind === "home") {
    return {
      "@context": "https://schema.org",
      "@type": "Person",
      name: siteContent.site.shortName,
      honorificSuffix: "MD",
      url: absolute("/"),
      image: absolute("/og.png"),
      jobTitle: "Assistant Professor and Pediatric Emergency Physician",
      worksFor: {
        "@type": "Organization",
        name: "University of Kentucky",
        url: "https://www.uky.edu/",
      },
      sameAs: [siteContent.site.profileUrl],
      knowsAbout: [
        "Healthcare artificial intelligence",
        "Medical education",
        "Clinical reasoning",
        "Cancer screening",
        "AI literacy",
      ],
    };
  }

  if (match.kind === "project") {
    return {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: match.project.title,
      description: match.project.summary,
      url: absolute(match.project.seo.canonicalPath),
      dateModified: match.project.lastVerifiedAt,
      about: {
        "@type": "Person",
        name: siteContent.site.shortName,
        url: absolute("/"),
      },
    };
  }

  if (
    match.kind === "note" &&
    match.note.publication === "approved" &&
    match.note.publishedAt
  ) {
    return {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: match.note.title,
      description: match.note.summary,
      datePublished: match.note.publishedAt,
      dateModified: match.note.updatedAt,
      url: absolute(match.note.seo.canonicalPath),
      author: {
        "@type": "Person",
        name: siteContent.site.shortName,
        url: absolute("/"),
      },
    };
  }

  if (
    match.kind === "story" &&
    match.story.publication === "approved" &&
    match.story.rights === "approved" &&
    match.story.transcriptReview === "approved" &&
    match.story.assets.state === "ready" &&
    match.story.assets.videoSrc &&
    match.story.assets.posterSrc
  ) {
    return {
      "@context": "https://schema.org",
      "@type": "VideoObject",
      name: match.story.title,
      description: match.story.summary,
      thumbnailUrl: absolute(match.story.assets.posterSrc),
      contentUrl: absolute(match.story.assets.videoSrc),
      duration: `PT${match.story.durationSeconds}S`,
      url: absolute(match.story.seo.canonicalPath),
    };
  }

  return undefined;
}
