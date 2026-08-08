import { content } from "#site-content";
import type {
  MediaStory,
  NoteItem,
  Project,
  ProjectId,
  SiteContent,
  TalkItem,
} from "./types";

export const siteContent: SiteContent = content;

export function getProject(id: ProjectId): Project {
  const project = siteContent.projects.find((item) => item.id === id);
  if (!project) throw new Error(`Unknown project: ${id}`);
  return project;
}

export function getProjectBySlug(slug: string): Project | undefined {
  return siteContent.projects.find((project) => project.slug === slug);
}

export function getStory(id: string): MediaStory | undefined {
  return siteContent.mediaStories.find((story) => story.id === id);
}

export function getStoryBySlug(slug: string): MediaStory | undefined {
  return siteContent.mediaStories.find((story) => story.slug === slug);
}

export function getTalk(id: string): TalkItem | undefined {
  return siteContent.talks.find((talk) => talk.id === id);
}

export function getNote(id: string): NoteItem | undefined {
  return siteContent.notes.find((note) => note.id === id);
}

export function getNoteBySlug(slug: string): NoteItem | undefined {
  return siteContent.notes.find((note) => note.slug === slug);
}
