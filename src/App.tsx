import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { Seo } from "./components/Seo";
import { HomePage } from "./pages/HomePage";
import { NotePage } from "./pages/NotePage";
import { NotesIndexPage } from "./pages/NotesIndexPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { ProjectPage } from "./pages/ProjectPage";
import { SpeakingPage } from "./pages/SpeakingPage";
import { StoryPage } from "./pages/StoryPage";
import { normalizePath, resolveRoute } from "./routes";

interface AppProps {
  readonly path?: string;
}

function Page({ path }: { readonly path: string }) {
  const route = resolveRoute(path);

  switch (route.kind) {
    case "home":
      return <HomePage />;
    case "project":
      return <ProjectPage project={route.project} />;
    case "notes":
      return <NotesIndexPage />;
    case "note":
      return <NotePage note={route.note} />;
    case "speaking":
      return <SpeakingPage />;
    case "story":
      return <StoryPage story={route.story} />;
    case "not-found":
      return <NotFoundPage />;
  }
}

function App({ path = "/" }: AppProps) {
  const normalizedPath = normalizePath(path);
  const route = resolveRoute(normalizedPath);

  return (
    <>
      <Seo metadata={route.seo} />
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>
      <Header path={normalizedPath} />
      <Page path={normalizedPath} />
      <Footer />
    </>
  );
}

export default App;
