import { useEffect } from "react";
import { track } from "../analytics";
import { getTalk, siteContent } from "../content";

export function SpeakingPage() {
  const { organizer } = siteContent;
  const contactEmail = organizer.contactHref.slice("mailto:".length).split("?")[0];

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("print") === "1") {
      window.requestAnimationFrame(() => window.print());
    }
  }, []);

  return (
    <main id="main-content" className="detail-page speaking-page">
      <aside className="print-one-sheet" aria-hidden="true">
        <header>
          <p>Tama Thé, MD</p>
          <h1>Making AI useful in healthcare.</h1>
          <span>Physician / Educator / Builder</span>
        </header>
        <p>{organizer.intro}</p>
        <div>
          {organizer.topics.map((topic) => (
            <article key={topic.id}>
              <h2>{topic.title}</h2>
              <p>{topic.abstract}</p>
              <span>{topic.formats.join(" · ")}</span>
            </article>
          ))}
        </div>
        <footer>
          <strong>{contactEmail}</strong>
          <span>Lexington, Kentucky</span>
        </footer>
      </aside>
      <header className="detail-hero">
        <p className="kicker">Speaking and collaboration</p>
        <h1>Practical AI for people responsible for what happens next.</h1>
        <p>{organizer.intro}</p>
        <div className="hero-actions">
          <a
            className="action action-primary"
            href={organizer.contactHref}
            onClick={() => track({ name: "contact_click", context: "speaking" })}
          >
            Discuss an invitation
          </a>
          <button
            className="action action-secondary print-button"
            type="button"
            onClick={() => window.print()}
          >
            Print one-sheet
          </button>
        </div>
      </header>

      <section className="detail-section" aria-labelledby="topics-title">
        <div className="section-intro section-intro-wide">
          <p className="kicker">Selected topics</p>
          <h2 id="topics-title">Adaptable formats, concrete outcomes.</h2>
        </div>
        <div className="topic-grid">
          {organizer.topics.map((topic, index) => {
            const sampleTalk = topic.sampleTalkId ? getTalk(topic.sampleTalkId) : undefined;
            return (
              <article key={topic.id}>
                <span className="topic-index">0{index + 1}</span>
                <h3>{topic.title}</h3>
                <p>{topic.abstract}</p>
                <h4>Best for</h4>
                <ul className="inline-list">
                  {topic.audiences.map((audience) => (
                    <li key={audience}>{audience}</li>
                  ))}
                </ul>
                <h4>Audience leaves with</h4>
                <ul>
                  {topic.takeaways.map((takeaway) => (
                    <li key={takeaway}>{takeaway}</li>
                  ))}
                </ul>
                <p className="topic-formats">Formats: {topic.formats.join(" · ")}</p>
                {sampleTalk?.href ? (
                  <a
                    href={sampleTalk.href}
                    onClick={() =>
                      track({ name: "talk_link_click", talkId: sampleTalk.id })
                    }
                  >
                    View related session: {sampleTalk.title}
                  </a>
                ) : null}
              </article>
            );
          })}
        </div>
      </section>

      <section className="detail-section" aria-labelledby="resources-title">
        <div className="section-intro">
          <p className="kicker">Organizer resources</p>
          <h2 id="resources-title">Copy, formats, and planning notes.</h2>
        </div>
        <div className="resource-list">
          {organizer.resources.map((resource) => (
            <article key={resource.id}>
              <div>
                <h3>{resource.label}</h3>
                <p>{resource.description}</p>
              </div>
              {"href" in resource ? (
                <a
                  href={resource.href}
                  download={resource.fileType === "txt" ? true : undefined}
                  onClick={() =>
                    track({
                      name: "organizer_resource_download",
                      resourceId: resource.id,
                    })
                  }
                >
                  {resource.fileType === "html" ? "Open" : "Download"} {resource.label}
                </a>
              ) : (
                <span>Awaiting approved asset</span>
              )}
            </article>
          ))}
        </div>
      </section>

      <section className="detail-section" aria-labelledby="faq-title">
        <div className="section-intro">
          <p className="kicker">Planning FAQ</p>
          <h2 id="faq-title">Useful details before the calendar invite.</h2>
        </div>
        <div className="faq-list">
          {organizer.faq.map((item) => (
            <details key={item.question}>
              <summary>{item.question}</summary>
              <p>{item.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section
        className="contact-section"
        id="contact"
        aria-labelledby="speaking-contact-title"
      >
        <div>
          <p className="kicker">Start a conversation</p>
          <h2 id="speaking-contact-title">
            Share the audience, decision, and constraints.
          </h2>
        </div>
        <div>
          <p>
            Include the event format, audience, date range, and what you want participants
            to understand or do afterward.
          </p>
          <a
            className="action action-primary"
            href={organizer.contactHref}
            onClick={() => track({ name: "contact_click", context: "speaking" })}
          >
            Email Tama
          </a>
        </div>
      </section>
    </main>
  );
}
