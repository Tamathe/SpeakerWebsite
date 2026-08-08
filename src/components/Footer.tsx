import { track } from "../analytics";

export function Footer() {
  return (
    <footer className="site-footer">
      <div>
        <strong>Tama Thé, MD</strong>
        <span>Useful AI in healthcare, education, and implementation.</span>
      </div>
      <nav aria-label="Footer navigation">
        <a
          href="/#work"
          onClick={() =>
            track({
              name: "nav_click",
              destination: "/#work",
              location: "footer",
            })
          }
        >
          Selected work
        </a>
        <a
          href="/speaking/"
          onClick={() =>
            track({ name: "nav_click", destination: "/speaking/", location: "footer" })
          }
        >
          Organizer kit
        </a>
        <a
          href="mailto:tsthe2@uky.edu?subject=Website%20Inquiry"
          onClick={() => track({ name: "contact_click", context: "home" })}
        >
          Email Tama
        </a>
      </nav>
    </footer>
  );
}
