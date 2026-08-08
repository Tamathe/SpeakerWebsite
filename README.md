# Tama Thé speaker site

A static React and TypeScript speaker site organized around a Signal Field: projects,
evidence, documentary stories, talks, notes, and an organizer kit. The repository keeps
editorial review content useful locally while making accidental publication fail closed.

## Build modes

| Command | Output | Purpose |
| --- | --- | --- |
| `npm run dev` | Vite dev server | Interactive local editing with review content |
| `npm run build:review` | `dist-review/` | Full local review site; robots block indexing |
| `npm run build:public-preview` | `dist-public-preview/` | Sanitized public model for QA; robots still block indexing |
| `npm run build:public` | `dist/` | Real release; requires explicit HTTPS origin and every release gate |

`dist-review/` can contain editorial drafts and must never be deployed. The public-preview
build excludes unapproved records but is intentionally non-deployable. Only a successful
`build:public` produces the configured hosting output.

## Verification

- `npm run verify` runs strict type checks, content/design/media/positioning gates, review
  and public-model unit tests, lint, and formatting.
- `npm run test:e2e` rebuilds and tests the full review site in Chromium.
- `npm run test:e2e:public` builds the sanitized preview and tests its routes, links,
  accessibility, mobile layout, and print one-sheet.
- `npm run check:media:publish` validates approval evidence and final media files. It is
  expected to fail until footage rights and review records are complete.
- `npm run check:media-security` runs adversarial path and approval-record regressions for
  the publication gate.

See [docs/release.md](docs/release.md) for the release workflow and
[docs/media/README.md](docs/media/README.md) for source-media governance.
