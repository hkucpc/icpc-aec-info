# Contributing to ICPC Asia EC & CCPC Info

Thanks for helping! This site publishes unofficial English translations of ICPC Asia EC and CCPC notices for international contestants, coaches, and volunteers. Translations are produced by volunteers and may contain errors — **the official Chinese documents always take precedence**.

## Ways to help

- **Translate a notice** — pick an open issue labeled [`translation`](https://github.com/hkucpc/icpc-aec-info/issues?q=is%3Aissue+is%3Aopen+label%3Atranslation) or open a [translation request](https://github.com/hkucpc/icpc-aec-info/issues/new?template=translation-request.yml).
- **Review a translation** — compare a pull request with the official Chinese source and comment on accuracy, missing conditions, and terminology.
- **Report a translation error** — use the [translation error template](https://github.com/hkucpc/icpc-aec-info/issues/new?template=translation-error.yml).
- **Improve the site** — accessibility, layout, search, metadata, and synchronization tooling changes are welcome through the [site issue template](https://github.com/hkucpc/icpc-aec-info/issues/new?template=site-issue.yml).

Be respectful and assume good faith; keep discussions focused on the documents and the site.

## Repository layout

| Path | What lives there |
| :--- | :--- |
| `docs/` | Site pages. `docs/intro.mdx` (Overview), `docs/glossary.mdx` (Glossary), and the contest overviews `docs/icpc.mdx` and `docs/ccpc.mdx` are site-authored; season translations live under `docs/icpc/<season>/` (currently `docs/icpc/51/`) and `docs/ccpc/<season>/` (currently `docs/ccpc/12/`), and season-independent rules under `docs/<contest>/rules/` (currently `docs/ccpc/rules/`) |
| `docs/icpc/51/assets/` | Images referenced by translated ICPC pages (WebP); put CCPC images in the matching `docs/ccpc/<season>/assets/` directory |
| `sidebars.ts` | Sidebar order and labels — every page must be listed here |
| `sync/notices.json` | Triage list of official notices that are not translated (`pending` / `ignored`); top-level fields cover ICPC Asia EC, the `ccpc` object covers CCPC |
| `sync/state.json` | Snapshot hashes of tracked official sources (ICPC Asia EC and CCPC) |
| `scripts/sync.mjs` | Metadata validation and official-notice synchronization (`scripts/lib/docs.mjs`, `official.mjs` for ICPC Asia EC, `ccpc.mjs` for CCPC) |
| `static/img/`, `src/css/custom.css` | Brand assets and theme styling |
| `.github/workflows/` | Deploy, PR test build, and the weekly notice sync check |
| `.nvmrc` | Node.js version used by CI (Node 24) |

## Requesting or claiming a translation

1. Check the [open issues](https://github.com/hkucpc/icpc-aec-info/issues) and the [site](https://hkucpc.github.io/icpc-aec-info/) so you do not duplicate work.
2. If the notice is not tracked yet, open a [translation request](https://github.com/hkucpc/icpc-aec-info/issues/new?template=translation-request.yml) with the official Chinese title, URL, and publication date.
3. Comment on the issue to claim it; a maintainer will assign it to you.
4. Open a pull request and reference the issue (`Closes #123`).

`npm run sync` also reports official notices from either contest that are neither translated nor triaged; maintainers turn those into issues.

## Translation workflow

1. Fork the repository and create a branch: `git checkout -b translate/<short-slug>` (or `fix/<slug>`, `site/<slug>`).
2. Add the page:
   - ICPC Asia EC season documents: `docs/icpc/<season>/<slug>.mdx` (currently `docs/icpc/51/<slug>.mdx`)
   - CCPC season documents: `docs/ccpc/<season>/<slug>.mdx` (for example `docs/ccpc/12/online-notice.mdx`)
   - Rules: `docs/<contest>/rules/<slug>.mdx` (currently `docs/ccpc/rules/`)
3. List the page in `sidebars.ts`. If the notice belongs on the season calendar, link it from `docs/intro.mdx` as well (and from `docs/ccpc.mdx` for CCPC documents).
4. Run the checks:

   ```bash
   npm install
   npm run check:metadata
   npm run typecheck
   npm run build
   ```

   If you added a new official source or an official document changed, also run `npm run sync:update` and commit `sync/state.json`.
5. Open a pull request and fill in the template checklist.

### Page structure

ICPC Asia EC notice:

```md
---
description: "One-sentence summary for search results and social previews."
source_kind: official
source_url: "https://icpc.pku.edu.cn/tzgg/<id>.htm"
source_published: "2026-08-29"
---

# English title of the notice

> [Original Chinese version](https://icpc.pku.edu.cn/tzgg/<id>.htm) (published August 29, 2026)

_Translator's note: only when something needs explanation._

Body…
```

CCPC notice (article page, with the document's own date when it differs):

```md
---
description: "One-sentence summary for search results and social previews."
source_kind: official
source_url: "https://ccpc.io/a/<id>.html"
source_published: "2026-09-09"
source_dated: "2026-08-25"
---

# English title of the notice

> [Original Chinese version](https://ccpc.io/a/<id>.html) (published September 9, 2026; document dated August 25, 2026)

Body…
```

- Use the official English title when the document has one; otherwise translate the Chinese title. Keep the title concise and match the sidebar label.
- Translate faithfully: do not add advice, and do not omit conditions, deadlines, or exceptions. Anything added for clarity must be marked as a translator's note.
- Keep university names bilingual where helpful (`English Name (中文名)`). Team and member names stay in Chinese, as published.
- Preserve the original numbering and table structure. Escape MDX-sensitive characters (`_`, `{`, `}`) in table cells and wrap placeholders in backticks.
- Images: crop or screenshot the original figure, convert it to WebP (quality ~82–90), save it under the season's `assets/` directory, and reference it with a relative path (`./assets/…`).

## Conventions

### Terminology and style

- Follow the [Glossary](docs/glossary.mdx). Key ICPC Asia EC terms: *Online Contest*, *Regional Contest*, *EC-Final*, *ICPC Asia EC Committee*, *Asia EC Regional Contests*, *Mainland China*, *Hong Kong and Macao*, *team captain* (队长), *team leader* (领队老师), *coach*, *qualification slots*, *bonus slots*, *incentive slots*, *support and incentive slots*, *wildcard slots*, *host university*, *problem-setting university*, *exam number*, *exam code*, *WeChat Mini Program*.
- Key CCPC terms: *Online Contest* (网络赛), *National Contest* (全国赛 / 分站赛), *XX Site* (e.g. Changchun Site; names follow CCPC award certificates), *Girls' Session* (女生专场 / 女生赛), *Special Session for Higher Vocational Colleges* (高职专场 / 高职赛), *Final* (总决赛), *gold/silver/bronze award*, *Excellence Award*, *Fastest Solution Award*, *Best Female Team Award*, *Perseverance Award*, *Best Junior-College Team Award*, *effective team*, *official team*, *starred (unofficial) team*, *team ranking*, *school ranking*, *CNAPS code*.
- Use American spelling and ASCII hyphens (`-`), not non-breaking hyphens.
- State times as `13:00 – 18:00 (UTC+8)`.
- Write dates in prose as `December 22, 2026`; metadata dates use `YYYY-MM-DD`.
- Link to other site pages with relative paths (`./online-handbook`).
- Add a `description` to every page's front matter — it is used for search results and social previews.

### Source metadata

Every page under `docs/` declares where its Chinese original comes from. The fields are flat, quoted strings in the front matter:

| Field | Required | Description |
| :--- | :--- | :--- |
| `source_kind` | yes | `official` (an `icpc.pku.edu.cn` or `ccpc.io` notice, article, or PDF), `external` (an official form hosted elsewhere, e.g. Tencent Docs), `unattributed` (a translation whose Chinese original has no public URL), or `original` (a site-authored page such as the Overview and Glossary) |
| `source_url` | official, external | URL of the Chinese original. For `official`: `https://icpc.pku.edu.cn/tzgg/<id>.htm`, `https://icpc.pku.edu.cn/docs/YYYY-MM/<id>.pdf`, `https://ccpc.io/a/<id>.html`, or `https://ccpc.io/uploads/YYYYMMDD/<file>.pdf` (percent-encode non-ASCII characters) |
| `source_published` | official (optional for external) | Date the official notice was published (`YYYY-MM-DD`). ICPC Asia EC dates follow the official notice list; CCPC dates follow the Beijing publication date of the ccpc.io article |
| `source_dated` | no | Date printed on the document itself when it differs from `source_published` (`YYYY-MM-DD`) |

- The body links to the original with `> [Original Chinese version](<source_url>) (published Month D, YYYY)`. The annotation must include the publication date (and the document date when `source_dated` is set); `external` sources annotate the host instead, e.g. `(Tencent Docs form)`.
- `unattributed` pages carry `> _No public URL is available for the Chinese original of this announcement._` instead of a link.
- Every page must be listed in `sidebars.ts`.

`npm run check:metadata` (run automatically by `npm run build`) validates the schema, unknown keys, dates, duplicate source URLs, the body link and its date annotation, sidebar coverage, and the triage file below. It needs no network access.

### Tracking official notices

Two files under `sync/` drive the scheduled synchronization check:

- `sync/notices.json` — triage list for official notices of the current season that are deliberately not translated. The top-level `season`, `since`, and `notices` cover ICPC Asia EC; the `ccpc` object holds the same fields for CCPC. `since` marks the first day of the season; every notice published on or after that date must be either translated (a page with the matching `source_url`) or listed here with `status: "pending"` (planned) or `"ignored"` (out of scope) and a `reason`.
- `sync/state.json` — content snapshots (SHA-256) of every tracked `official` source, generated by `npm run sync:update`. For ICPC Asia EC notice pages the snapshot covers the page metadata/text and the attached PDF; for PDF sources it covers the file bytes. For CCPC articles it covers the title, publication time, normalized text, and any linked PDFs; CCPC PDFs are hashed by file bytes.

`npm run sync` fetches both official indexes — the ICPC Asia EC notice index (`https://icpc.pku.edu.cn/tzgg/index.htm` and its pagination) and the CCPC article index (`https://ccpc.io/api`, channels for rules, contests, and notices) — compares them with the tracked pages and `sync/notices.json`, and checks every tracked source URL. It reports:

- new official notices from either contest that are neither translated nor triaged,
- official notice dates that differ from `source_published`,
- tracked notices that disappeared from an official index,
- official sources whose content changed since the recorded snapshot (or are missing from `sync/state.json`),
- unreachable sources and stale snapshot entries.

It exits `0` when clean, `1` on drift or metadata errors, and `2` when an official site cannot be fetched. Pass `--report <file>` to write the Markdown report to a file.

The `Sync official notices` workflow (`.github/workflows/sync-notices.yml`) runs this check every Monday at 02:00 UTC and on demand via `workflow_dispatch`. On drift it opens an issue titled **Official notice sync report** (or updates the existing one); when the check is clean again it closes that issue.

### Adding a notice

1. Translate the notice into the right directory (`docs/icpc/<season>/` or `docs/ccpc/<season>/` for season documents; `docs/<contest>/rules/` for rules) and add the front matter fields above plus the `> [Original Chinese version](...)` link.
2. List the page in `sidebars.ts` (under the matching contest's stage group). If the notice has a date, add it to the single season calendar in `docs/intro.mdx`, which is the only schedule the site maintains.
3. For a notice that will not be translated, add an entry to the relevant section of `sync/notices.json` instead.
4. Run `npm run check:metadata` and `npm run sync:update` (which records the new snapshot), then `npm run build`.

### Season rollover

When a new season starts — for example, the 52nd ICPC season in 2027–28 or the 13th CCPC in 2027–28:

1. Create `docs/icpc/<season>/` for ICPC Asia EC and/or `docs/ccpc/<n>/` for CCPC, and update `sidebars.ts`, the season calendar in `docs/intro.mdx`, the season links in `docs/icpc.mdx` and `docs/ccpc.mdx`, and the README site structure table.
2. Move superseded pages to an Archive category instead of deleting them.
3. Update `season` and `since` in `sync/notices.json` (both the top-level ICPC section and the `ccpc` section), and prune triage entries for the old season.
4. Run `npm run sync:update` to refresh `sync/state.json`; entries for sources that are no longer tracked are dropped automatically.
5. Update assets and metadata that mention the season, such as `static/img/social-card.png` and the site description in `docusaurus.config.ts`.

## Review and merge

- Pull requests run two GitHub Actions checks: **Check metadata** (`npm run check:metadata`) and **Test deployment** (`npm run typecheck` and `npm run build`); a maintainer reviews translation accuracy against the official source.
- Pull requests are squash-merged into `master`. The head branch is deleted automatically, and the deploy workflow publishes the site to GitHub Pages.
- Reviewers check the source metadata, the original link, terminology, and that no conditions or deadlines were dropped. Reviewers may push follow-up commits or ask for changes; the author resolves conversations.

## Reporting translation errors

Open an issue with the [translation error template](https://github.com/hkucpc/icpc-aec-info/issues/new?template=translation-error.yml): page, quoted English text, official Chinese reference, and a suggested correction. Typos and terminology fixes can also go straight to a pull request.

## Questions

Use the [`question` label](https://github.com/hkucpc/icpc-aec-info/issues?q=label%3Aquestion) or comment on the relevant issue. For anything about a contest itself, consult the official sites — ICPC Asia EC at [icpc.pku.edu.cn](https://icpc.pku.edu.cn/) and CCPC at [ccpc.io](https://ccpc.io/).
