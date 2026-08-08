import { track } from "../analytics";
import { getNote, getStory, getTalk, siteContent } from "../content";
import type { Project } from "../types";
import { MediaGallery } from "../components/MediaGallery";

interface ProjectPageProps {
  readonly project: Project;
}

export function ProjectPage({ project }: ProjectPageProps) {
  const stories = project.storyIds.flatMap((id) => {
    const story = getStory(id);
    return story ? [story] : [];
  });
  const talks = project.talkIds.flatMap((id) => {
    const talk = getTalk(id);
    return talk ? [talk] : [];
  });
  const notes = project.noteIds.flatMap((id) => {
    const note = getNote(id);
    return note ? [note] : [];
  });

  return (
    <main id="main-content" className="detail-page">
      <header className="detail-hero">
        <a className="breadcrumb" href="/#work">
          <span aria-hidden="true">←</span> Selected work
        </a>
        <div className="detail-status">
          <span>{project.status.replaceAll("-", " ")}</span>
          <span>Verified {project.lastVerifiedAt}</span>
        </div>
        <h1>{project.title}</h1>
        <p>{project.summary}</p>
      </header>

      <section className="detail-grid" aria-label="Project overview">
        <article>
          <p className="kicker">Problem</p>
          <h2>What the system has to solve</h2>
          <p>{project.problem}</p>
        </article>
        <article>
          <p className="kicker">Approach</p>
          <h2>Current public scope</h2>
          <p>{project.approach}</p>
        </article>
        <article>
          <p className="kicker">Role</p>
          <h2>What is attributable</h2>
          <p>{project.role}</p>
        </article>
      </section>

      <section className="detail-section" aria-labelledby="evidence-title">
        <div className="section-intro">
          <p className="kicker">Sources and context</p>
          <h2 id="evidence-title">What supports the public record.</h2>
        </div>
        <div className="evidence-list">
          {project.evidence.map((item) => (
            <article key={item.id}>
              <div>
                <span>{item.label}</span>
                <span data-state={item.state}>{item.state.replaceAll("-", " ")}</span>
              </div>
              <p>{item.claim}</p>
              {item.sourceUrl && item.sourceLabel ? (
                <a href={item.sourceUrl}>Read source: {item.sourceLabel}</a>
              ) : (
                <small>External supporting source still needed.</small>
              )}
            </article>
          ))}
        </div>
      </section>

      {stories.length ? (
        <MediaGallery
          stories={stories}
          source="project"
          withHeading={false}
          onOpenChange={() => undefined}
        />
      ) : null}

      <section className="detail-section related-grid" aria-label="Related material">
        <div>
          <p className="kicker">Related talks</p>
          {talks.map((talk) => (
            <article className="related-row" key={talk.id}>
              <h2>{talk.title}</h2>
              <p>{talk.summary}</p>
              {talk.href ? (
                <a
                  href={talk.href}
                  onClick={() => track({ name: "talk_link_click", talkId: talk.id })}
                >
                  View session page
                </a>
              ) : null}
            </article>
          ))}
        </div>
        <div>
          <p className="kicker">Related notes</p>
          {notes.map((note) => (
            <article className="related-row" key={note.id}>
              <h2>{note.title}</h2>
              <p>{note.summary}</p>
              <a href={`/notes/${note.slug}/`}>
                {note.publication === "approved"
                  ? "Read field note"
                  : "Read editorial draft"}
              </a>
            </article>
          ))}
        </div>
      </section>

      {project.openQuestions.length ? (
        <section className="verification-callout" aria-labelledby="verify-title">
          <p className="kicker">Editorial verification queue</p>
          <h2 id="verify-title">What still needs a source or approval</h2>
          <ul>
            {project.openQuestions.map((question) => (
              <li key={question}>{question}</li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="detail-contact" id="contact" aria-label="Project contact">
        <h2>Discuss this work</h2>
        <p>{siteContent.invite.summary}</p>
        <a
          className="action action-primary"
          href={siteContent.invite.email}
          onClick={() => track({ name: "contact_click", context: "project" })}
        >
          Send a note
        </a>
      </section>
    </main>
  );
}
