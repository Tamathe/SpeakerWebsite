# Content governance

Updated: 2026-08-08

The public site separates what is known, what is approved biographical copy, and what still needs evidence. This keeps a polished narrative from turning active work into unsupported outcome claims.

## Claim states

- `externally-verified`: supported by a linked institutional page, publication, grant record, or event page. Record the URL and verification date.
- `approved-copy`: approved professional or biographical wording that may be used as positioning, but not as measured evidence.
- `needs-citation`: plausible working copy that remains unpublished or clearly labeled until a source is added.
- `confidential`: known internally and deliberately withheld.
- `aspirational`: a stated direction, not a completed result.

## Publication states

- `draft`: incomplete and never indexed.
- `editorial-review`: readable in local review builds, but `noindex` and not promoted as final.
- `approved`: eligible for a public build if every linked media and evidence gate also passes.
- `archived`: retained for history and removed from current navigation.

## Release checklist

1. Verify role, partners, dates, project stage, and every outcome claim.
2. Add a direct source and verification date for factual claims that extend beyond approved biography copy.
3. Review notes for patient privacy, partner attribution, and unpublished research details.
4. Approve footage rights, identifiable-person likeness permission, final video/poster
   hashes, captions, transcripts, and credits separately. Preserve the matching publish
   render receipt.
5. Run `npm run check:media:publish`; a public build must not proceed while that command fails.
6. Set a production `SITE_ORIGIN` and `CONFIRM_PUBLIC_RELEASE=true` only for a cleared
   release. The build script sets its internal `PUBLIC_BUILD` flag.

The media clearance record is intentionally separate from the derivative recipe. Re-encoding a clip never changes its permission status.
