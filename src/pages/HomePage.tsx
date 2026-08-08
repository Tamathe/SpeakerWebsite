import { useState } from "react";
import { track } from "../analytics";
import { siteContent } from "../content";
import { HeroMedia } from "../components/HeroMedia";
import { MediaGallery } from "../components/MediaGallery";
import { SignalField } from "../components/SignalField";

export function HomePage() {
  const [isMediaOpen, setIsMediaOpen] = useState(false);
  const { hero, projects, talks, notes, profile, credentials, invite } = siteContent;
  const hasStories = siteContent.mediaStories.length > 0;
  const fieldCount = siteContent.signalNodes.length;

  return (
    <main id="main-content">
      <section className="hero" aria-labelledby="hero-name">
        <HeroMedia asset={siteContent.heroMedia} paused={isMediaOpen} />
        <div className="hero-copy">
          <h1 id="hero-name">{hero.name}</h1>
          <p className="hero-statement">{hero.statement}</p>
          <p className="hero-descriptor">{hero.descriptor}</p>
          <p className="hero-summary">{hero.summary}</p>
          <div className="hero-actions">
            <a
              className="action action-primary"
              href={hero.primaryAction.href}
              onClick={() => track({ name: "hero_cta_click", destination: "field" })}
            >
              {hero.primaryAction.label}
            </a>
            <a
              className="action action-secondary"
              href={hero.secondaryAction.href}
              onClick={() => track({ name: "hero_cta_click", destination: "speaking" })}
            >
              {hero.secondaryAction.label}
            </a>
          </div>
        </div>
        <div className="hero-coordinate" aria-hidden="true">
          <span>Lexington / Kentucky</span>
          <span>Clinical systems / public infrastructure</span>
        </div>
      </section>

      <section className="section field-section" id="field" aria-labelledby="field-title">
        <div className="section-intro">
          <p className="kicker">
            Signal Field / {fieldCount} connected {fieldCount === 1 ? "body" : "bodies"} of
            work
          </p>
          <h2 id="field-title">The model is never the whole system.</h2>
          <p>
            Select a field to see the project, evidence line,
            {hasStories ? " related story," : " related talk,"} and the implementation
            question underneath it.
          </p>
        </div>
        <SignalField nodes={siteContent.signalNodes} stories={siteContent.mediaStories} />
      </section>

      {hasStories ? (
        <MediaGallery stories={siteContent.mediaStories} onOpenChange={setIsMediaOpen} />
      ) : null}

      <section className="section work-section" id="work" aria-labelledby="work-title">
        <div className="section-intro section-intro-wide">
          <p className="kicker">Selected work / from models to systems</p>
          <h2 id="work-title">Clinical AI that has to work beyond the demo.</h2>
          <p>
            Project records connect the clinical problem, implementation approach, role, and
            public evidence behind the work.
          </p>
        </div>
        <div className="project-grid">
          {projects.map((project, index) => (
            <article className="project-card" key={project.id}>
              <div className="project-card-meta">
                <span>0{index + 1}</span>
                <span>{project.status.replaceAll("-", " ")}</span>
              </div>
              <h3>{project.title}</h3>
              <p>{project.summary}</p>
              <div className="project-card-proof">
                <span>{project.evidence.length}</span>
                <p>public {project.evidence.length === 1 ? "source" : "sources"}</p>
              </div>
              <a
                className="text-link"
                href={`/work/${project.slug}/`}
                onClick={() =>
                  track({ name: "project_open", projectId: project.id, source: "card" })
                }
              >
                Read project record <span aria-hidden="true">→</span>
              </a>
            </article>
          ))}
        </div>
      </section>

      <section
        className={`section talks-notes${notes.length ? "" : " talks-only"}`}
        id="talks"
        aria-labelledby="talks-title"
      >
        <div className="talks-column">
          <div className="section-intro">
            <p className="kicker">Selected teaching and talks</p>
            <h2 id="talks-title">Sessions built around decisions.</h2>
          </div>
          <div className="talk-list">
            {talks.map((talk) => (
              <article className="talk-row" key={talk.id}>
                <p>{talk.audience}</p>
                <div>
                  <h3>{talk.title}</h3>
                  <span>{talk.summary}</span>
                </div>
                <div>
                  {"href" in talk ? (
                    <a
                      href={talk.href}
                      onClick={() => track({ name: "talk_link_click", talkId: talk.id })}
                    >
                      View session page for {talk.title}
                    </a>
                  ) : (
                    <small>Session link in editorial review</small>
                  )}
                  {"note" in talk ? <small>{talk.note}</small> : null}
                </div>
              </article>
            ))}
          </div>
        </div>
        {notes.length ? (
          <aside className="notes-column" aria-labelledby="notes-title">
            <div className="section-intro">
              <p className="kicker">Field notes</p>
              <h2 id="notes-title">
                {notes.every((note) => note.publication === "approved")
                  ? "Ideas from the field."
                  : "Ideas in editorial review."}
              </h2>
            </div>
            <div className="note-list">
              {notes.map((note) => (
                <article className="note-row" key={note.id}>
                  <p>{note.type}</p>
                  <h3>{note.title}</h3>
                  <span>{note.summary}</span>
                  <a
                    href={`/notes/${note.slug}/`}
                    onClick={() =>
                      track({ name: "note_open", noteId: note.id, source: "home" })
                    }
                  >
                    {note.publication === "approved"
                      ? "Read field note"
                      : "Read editorial draft"}
                  </a>
                </article>
              ))}
            </div>
            <a className="text-link" href="/notes/">
              Browse all field notes <span aria-hidden="true">→</span>
            </a>
          </aside>
        ) : null}
      </section>

      <section className="section about-section" id="about" aria-labelledby="about-title">
        <div className="section-intro">
          <p className="kicker">Brief profile</p>
          <h2 id="about-title">{profile.title}</h2>
        </div>
        <div className="about-copy">
          <p>{profile.summary}</p>
          <ul>
            {profile.details.map((detail) => (
              <li key={detail}>{detail}</li>
            ))}
          </ul>
        </div>
        <div className="credential-strip">
          {credentials.map((credential) => (
            <article key={credential.label}>
              <p>{credential.label}</p>
              <span>{credential.detail}</span>
            </article>
          ))}
        </div>
      </section>

      <section className="organizer-band" aria-labelledby="organizer-title">
        <p className="kicker">For organizers</p>
        <h2 id="organizer-title">Start with the audience and the decision.</h2>
        <p>{siteContent.organizer.intro}</p>
        <a className="action action-primary" href="/speaking/">
          Open the organizer kit
        </a>
      </section>

      <section className="contact-section" id="contact" aria-labelledby="contact-title">
        <div>
          <p className="kicker">Contact</p>
          <h2 id="contact-title">{invite.title}</h2>
        </div>
        <div>
          <p>{invite.summary}</p>
          <a
            className="action action-primary"
            href={invite.email}
            onClick={() => track({ name: "contact_click", context: "home" })}
          >
            Send a note
          </a>
        </div>
      </section>
    </main>
  );
}
