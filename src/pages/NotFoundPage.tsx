export function NotFoundPage() {
  return (
    <main id="main-content" className="not-found-page">
      <p className="kicker">404 / signal not found</p>
      <h1>This page is outside the field.</h1>
      <p>The link may have moved, or the record may still be in editorial review.</p>
      <a className="action action-primary" href="/">
        Return home
      </a>
    </main>
  );
}
