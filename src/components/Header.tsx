import { track } from "../analytics";
import { siteContent } from "../content";

const navigation = [
  { label: "Field", hash: "field" },
  { label: "Stories", hash: "stories", requiresStories: true },
  { label: "Work", hash: "work" },
  { label: "Talks", hash: "talks" },
  { label: "About", hash: "about" },
] as const;

interface HeaderProps {
  readonly path: string;
}

export function Header({ path }: HeaderProps) {
  const homePrefix = path === "/" ? "" : "/";

  return (
    <header className="site-header">
      <a
        className="brand"
        href="/"
        aria-label="Tama Thé homepage"
        aria-current={path === "/" ? "page" : undefined}
        onClick={() => track({ name: "nav_click", destination: "/", location: "header" })}
      >
        <span>Tama Thé</span>
        <small>MD</small>
      </a>
      <nav className="nav-links" aria-label="Primary navigation">
        {navigation
          .filter(
            (item) => !("requiresStories" in item) || siteContent.mediaStories.length > 0,
          )
          .map((item) => (
            <a
              href={`${homePrefix}#${item.hash}`}
              aria-current={
                (item.hash === "work" && path.startsWith("/work/")) ||
                (item.hash === "stories" && path.startsWith("/stories/"))
                  ? "page"
                  : undefined
              }
              key={item.hash}
              onClick={() =>
                track({
                  name: "nav_click",
                  destination: `#${item.hash}`,
                  location: "header",
                })
              }
            >
              {item.label}
            </a>
          ))}
        {siteContent.notes.length ? (
          <a
            href="/notes/"
            aria-current={
              path === "/notes/" || path.startsWith("/notes/") ? "page" : undefined
            }
            onClick={() =>
              track({ name: "nav_click", destination: "/notes/", location: "header" })
            }
          >
            Notes
          </a>
        ) : null}
        <a
          href="/speaking/"
          aria-current={path === "/speaking/" ? "page" : undefined}
          onClick={() =>
            track({ name: "nav_click", destination: "/speaking/", location: "header" })
          }
        >
          For organizers
        </a>
      </nav>
      <a
        className="nav-contact header-contact"
        href={`${homePrefix}#contact`}
        onClick={() => track({ name: "contact_click", context: "header" })}
      >
        Contact
      </a>
    </header>
  );
}
