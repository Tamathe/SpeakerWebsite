# Curated media index

Updated: 2026-08-08

This index covers the Sony camera folder supplied for the speaker-site and AI Incubator-site work. It is a curation layer, not a copy of the source media.

## Inventory

- 23 MP4 files
- 98,747,183,635 source bytes (98.75 GB / 91.97 GiB)
- 4:05:56 total camera duration
- 23 contact sheets
- 20 compact audio proxies and transcript attempts
- 1 orphan Sony metadata file: `C0028M01.XML` has no matching `C0028.MP4`

Private generated artifacts stay under `%LOCALAPPDATA%\SpeakerMediaIndex`. Full transcripts and absolute source paths are not stored in this project.

## Best material

| Rank | Source | Best role | Why it matters |
| --- | --- | --- | --- |
| 1 | `C0029` | Speaker-site anchor | One stage talk contains the cancer-screening, diabetic-retinopathy, statewide infrastructure, health-literacy, and human-connection story. |
| 2 | `C0040` | Incubator identity | Tama participates in a healthcare demo and gives a natural 22-second definition of the Incubator. |
| 3 | `C0047` | Student voices | Medical students explain why AI matters to their future practice and how engineering, medicine, and projects connect. |
| 4 | `C0046` | Project proof | Strong close-ups and clear explanations of pediatric gaming, accessible controls, AR distraction, and pain management. |
| 5 | `C0037` | Project proof | A concise AI-guided ultrasound training demonstration. |
| 6 | `C0038` | Incubator in action | Students discuss rural EMS constraints while Tama connects them to partners and next steps. |
| 7 | `C0048` | Project proof | A student-led drone, sensing, and AI-location demonstration. |
| 8 | `C0042` / `C0043` | Builder culture | One builder describes an AI development team; another explains planning, patterns, security, and failure modes. |
| Pending | `C0050` / `C0051` | May faculty session | Strong lecture and conversation visuals, but camera audio is unusable; sync the separate audio before selecting cuts. |

## Speaker-site cuts

| Source | Time | Story |
| --- | --- | --- |
| `C0029` | `21:27-22:06` | Kentucky zip codes, life expectancy, and closing cancer-screening gaps |
| `C0029` | `22:06-22:39` | Conversational AI outreach with strict guardrails |
| `C0029` | `29:59-30:44` | A digital care grid and Kentucky Health Intelligence Utility |
| `C0029` | `37:18-37:37` | Diabetic-retinopathy cameras and deep-learning models in primary care |
| `C0029` | `37:41-38:17` | A language model that understands how Kentucky patients speak |
| `C0029` | `40:25-40:45` | The chasm between an idea and reality |
| `C0029` | `49:57-50:46` | Language models as a health-literacy tool |
| `C0029` | `55:36-56:04` | Human connection plus more precise, impactful care |
| `C0040` | `02:58-03:02` | A spontaneous physician reaction: bring the project into the emergency department |
| `C0047` | `01:46-02:14` | A medical student wants AI in her back pocket to become a better physician |

The editorial center should be the work: Kentucky problems, real projects, visible students, and practical outcomes. Tama is the connective presence rather than the subject of every frame.

## Incubator-site cuts

| Source | Time | Story |
| --- | --- | --- |
| `C0040` | `03:15-03:37` | Natural definition of the AI Incubator |
| `C0047` | `00:34-01:04` | A pivotal day for AI at UK |
| `C0047` | `01:46-02:14` | AI as part of becoming a better physician |
| `C0047` | `03:22-03:45` | A bridge between engineering and medicine |
| `C0047` | `04:00-04:27` | Diverse backgrounds converging on healthcare |
| `C0046` | `00:56-01:34` | AR distraction and pain management for pediatric patients |
| `C0037` | `00:29-00:55` | AI-guided ultrasound training |
| `C0038` | `01:20-02:25` | Students adapt a project for rural EMS constraints |
| `C0048` | `00:08-00:39` | Testing drone payloads for a delivery project |
| `C0042` | `00:01-00:11` | AI as a personal software-development team |
| `C0043` | `00:24-01:33` | Why planning and engineering discipline still matter with AI |
| `C0031` | `07:57-08:54` | Student-built AI mentoring chatbot; the rest of this source is about Dr. Ballard |

## Supporting footage

- `C0034`: office and workstation movement for a muted loop
- `C0035`, `C0036`, `C0044`, `C0045`, `C0049`: AI in Action crowd and transition footage
- `C0039`: pediatric gaming conversation and possible Microsoft connection
- `C0041`: seven-second builder sound bite
- `C0051`: post-session conversation and networking visuals after audio sync

## Archive

- `C0030`: half-second setup fragment
- `C0032`: tripod/setup fragment
- `C0033`: computer-screen setup fragment
- `C0028M01.XML`: metadata only; matching video is missing

## Publication checks

- Confirm releases or event-use permission for every identifiable student, presenter, attendee, and panelist.
- Confirm project names and attribution before publishing a project card.
- Treat machine transcripts as edit guides, then verify captions against the final audio by ear.
- Keep the May files visual-only until the separate audio is synced and reviewed.

## Site media pipeline

`media-derivatives.json` records reproducible edit decisions without storing source paths.
`media-clearances.json` records rights and likeness approval independently. Video, poster,
caption, and transcript approvals are bound to the SHA-256 hashes of the exact reviewed
files. A rendered file is not evidence of permission.

- `npm run check:media` validates the local-review recipe and reports clearance warnings.
- `npm run check:media-security` proves representative traversal and malformed-approval
  mutations are rejected.
- `npm run check:media:publish` is a hard release gate. It requires approved rights, likeness, captions, editorial review, and valid outputs.
- `powershell -File scripts/render-site-media.ps1 -SourceRoot <source-folder>` renders ignored review copies after the source drive is connected.
- Publication mode is intentionally unavailable until the clearance manifest is approved. `C0050` and `C0051` are excluded from every site recipe.

Publication also requires `docs/media/render-receipt.json`. The receipt must describe a
publish-mode render from the current derivative manifest, match every cleared source hash,
and match every declared output byte-for-byte. Caption and transcript paths are confined to
`docs/media/transcripts/`; public media cannot contain symlinks or undeclared files.
