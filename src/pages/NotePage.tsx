import { track } from "../analytics";
import { getProject } from "../content";
import type { NoteItem } from "../types";

interface NotePageProps {
  readonly note: NoteItem;
}

export function NotePage({ note }: NotePageProps) {
  const isPublished =
    note.publication === "approved" && Boolean(note.publishedAt) && !note.seo.noindex;

  return (
    <main id="main-content" className="article-page">
      <header className="article-header">
        <a className="breadcrumb" href="/notes/">
          <span aria-hidden="true">←</span> Field notes
        </a>
        <p className="kicker">
          {note.type} / {note.publication.replaceAll("-", " ")}
        </p>
        <h1>{note.title}</h1>
        <p>{note.summary}</p>
        <div className="topic-list" aria-label="Topics">
          {note.topics.map((topic) => (
            <span key={topic}>{topic}</span>
          ))}
        </div>
      </header>
      <article className="article-body">
        <aside>
          <strong>{isPublished ? "Publication details" : "Editorial status"}</strong>
          <p>
            {isPublished
              ? `Published ${note.publishedAt}; reviewed for the public site.`
              : "This draft is available for local review and is excluded from the public sitemap until author approval."}
          </p>
          <span>Updated {note.updatedAt}</span>
        </aside>
        <div>
          {note.sections.map((section) => (
            <section key={section.heading}>
              <h2>{section.heading}</h2>
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </section>
          ))}
          {note.citations.length ? (
            <section className="citations" aria-labelledby="citations-title">
              <h2 id="citations-title">Sources and further reading</h2>
              <ul>
                {note.citations.map((citation) => (
                  <li key={citation.href}>
                    <a href={citation.href}>{citation.label}</a>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>
      </article>
      <section className="related-projects" aria-labelledby="related-projects-title">
        <p className="kicker">Related work</p>
        <h2 id="related-projects-title">Project records connected to this note</h2>
        <div>
          {note.relatedProjectIds.map((id) => {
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
