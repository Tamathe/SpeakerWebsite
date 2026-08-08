# Release workflow

Updated: 2026-08-08

The repository has three deliberately separate outcomes. A review build exposes the full
editorial model locally. A public preview proves the filtered experience without allowing
indexing. A real public build is the only path that can write `dist/`.

## Current release state

The code and sanitized public experience are ready for review. Publication remains blocked
because the source-media drive is unavailable and the footage records do not yet contain
approved rights, likeness, caption, transcript, and editorial evidence. This is intentional:
editing a status string is insufficient because the gate also requires approver, strict
calendar dates, recognized approval references, permitted use, source hashes, reviewed
output hashes, a matching render receipt, and validated media files.

`C0050` and `C0051` are excluded from every site recipe. They should remain excluded until
their separate audio is synchronized and reviewed.

## Local review

```powershell
npm ci
npm run build:review
npm run preview
```

Open `http://127.0.0.1:4173/`. This output is `noindex`, contains review-only material, and
must not be uploaded to a public host.

To inspect exactly what an approved-only site would contain:

```powershell
npm run test:e2e:public
npm run preview:public-review
```

Open `http://127.0.0.1:4174/`. The preview has a sanitized content model and still emits
`Disallow: /` so it cannot be mistaken for a release artifact.

## Clear the media gate

1. Reconnect the source-media folder and run
   `powershell -File scripts/render-site-media.ps1 -SourceRoot <source-folder>`.
2. Confirm event-use rights and likeness permission for every identifiable person.
3. Add approval references, custodians, permitted uses, approvers, approval dates, expiry
   dates where applicable, and source SHA-256 hashes to `docs/media/media-clearances.json`.
   Approval references must be an HTTPS record or a prefixed ID such as `consent:...`,
   `release:...`, `contract:...`, `event:...`, `email:...`, or `ticket:...`.
4. Use the review render receipt to record the exact video and poster hashes in
   `docs/media/media-derivatives.json`, then add a distinct editorial approval ID, approver,
   and date for those outputs.
5. Review final audio by ear and approve the exact caption and transcript files separately,
   including each approver, date, and hash in `docs/media/media-derivatives.json`.
6. Review the final framing, edit order, fades, attribution, codecs, dimensions, duration,
   black frames, and size budgets.
7. Run the renderer in `publish` mode. It writes a source/output receipt, validates staging,
   promotes transactionally, validates again in place, and restores the previous media set
   and receipt if any promotion step fails.
8. Run `npm run check:media:publish` until it passes without overrides.

The publish receipt is stored at `docs/media/render-receipt.json`, outside `public/media`, so
the audit record is available to the release gate without becoming a public download. An
unsigned receipt assumes the repository and CI controls are trusted; organizations needing
an independent trust boundary should sign or attest the receipt in protected CI.

## Produce the real release

Copy `.env.example` to an ignored local environment file or configure the equivalent values
in the hosting provider:

```text
SITE_ORIGIN=https://your-real-domain.example
CONFIRM_PUBLIC_RELEASE=true
```

Then run:

```powershell
npm run build:public
```

The command validates the HTTPS origin, regenerates and type-checks approved-only content,
runs the complete verification suite, enforces the media publication gate, prerenders only
indexable routes, generates discovery files, scans the emitted bundle for excluded titles
and review markers, and atomically promotes the validated staging folder to `dist/`.

Vercel is configured to use this same command. Do not set
`CONFIRM_PUBLIC_RELEASE=true` in hosting until the checklist above is complete.
