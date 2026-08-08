import { track } from "../analytics";
import { siteContent } from "../content";

export function NotesIndexPage() {
  const isPublished = siteContent.notes.every(
    (note) => note.publication === "approved" && !note.seo.noindex,
  );

  return (
    <main id="main-content" className="detail-page">
      <header className="detail-hero compact-detail-hero">
        <p className="kicker">
          {isPublished ? "Published field notes" : "Living archive / editorial review"}
        </p>
        <h1>Field notes</h1>
        <p>
          {isPublished
            ? "Essays about healthcare AI, implementation, education, and the systems around a model."
            : "Working essays about healthcare AI, implementation, education, and the systems around a model. These drafts remain noindex until author review is complete."}
        </p>
      </header>
      <section className="notes-index" aria-label="Field notes">
        {siteContent.notes.map((note) => (
          <article key={note.id}>
            <div>
              <span>{note.type}</span>
              <span>{note.publication.replaceAll("-", " ")}</span>
            </div>
            <h2>{note.title}</h2>
            <p>{note.summary}</p>
            <ul aria-label="Topics">
              {note.topics.map((topic) => (
                <li key={topic}>{topic}</li>
              ))}
            </ul>
            <a
              href={`/notes/${note.slug}/`}
              onClick={() => track({ name: "note_open", noteId: note.id, source: "index" })}
            >
              {note.publication === "approved" ? "Read field note" : "Read editorial draft"}{" "}
              <span aria-hidden="true">→</span>
            </a>
          </article>
        ))}
      </section>
    </main>
  );
}
