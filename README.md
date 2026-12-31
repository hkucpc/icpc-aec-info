# ICPC Asia EC Info

**Know the Region. Know the Rules.**

An unofficial, community-driven English information site for the ICPC Asia EC region. It publishes English translations of official notices from [icpc.pku.edu.cn](https://icpc.pku.edu.cn/) — contest handbooks, pre-contest announcements, slot allocation plans, and EC-Final notices — for international contestants, coaches, and volunteers.

> **Disclaimer:** This site is not affiliated with ICPC Asia EC or the ICPC Foundation. Translations are produced by volunteers and may contain errors. The official Chinese documents always take precedence.

## Site structure

| Section | Content |
| :--- | :--- |
| Overview (`docs/intro.mdx`) | Start Here links, 2026–27 season calendar, disclaimer |
| Glossary (`docs/glossary.mdx`) | Translation conventions and key terms |
| Online Contest | Handbook and pre-contest announcements for the two online sessions |
| Regional Contests | Slot allocation plans for Xi'an, Chengdu, Wuhan, Nanjing, Shenyang, Shanghai, Nanchang, and Hong Kong & Macao |
| EC-Final | Slot allocation plan, qualifying team list, registration and hotel guide |
| Archive | Superseded notices (e.g. the OMS macOS application form) |

## Local development

Requires Node.js 20+.

```bash
npm install
npm run start          # local dev server
npm run typecheck      # TypeScript check
npm run check:metadata # validate source metadata (offline)
npm run build          # production build into build/ (runs check:metadata first)
npm run serve          # preview the production build
npm run sync           # fetch official notices and report drift
npm run sync:update    # refresh sync/state.json after reviewing changes
```

The site is deployed automatically to GitHub Pages by GitHub Actions on every push to `master`; pull requests run a test deployment. Because `npm run build` runs `check:metadata` first, both workflows reject pages with invalid source metadata.

## Editing and translation conventions

- Add a `description` to every page's front matter — it is used for search results and social previews.
- Declare the Chinese original in the front matter with the source metadata described below.
- Keep terminology consistent with the [Glossary](docs/glossary.mdx): *Online Contest*, *EC-Final*, *ICPC Asia EC Committee*, *bonus slots*, *team captain*, *team leader*, *Mainland China*, *Hong Kong and Macao*.
- Use American spelling, ASCII hyphens, and state times as `UTC+8`.
- Escape MDX-sensitive characters (`_`, `{`, `}`) in table cells.

## Source metadata and synchronization

Every page under `docs/` declares where its Chinese original comes from. The fields are flat, quoted strings in the front matter:

| Field | Required | Description |
| :--- | :--- | :--- |
| `source_kind` | yes | `official` (an `icpc.pku.edu.cn` notice or PDF), `external` (an official form hosted elsewhere, e.g. Tencent Docs), `unattributed` (a translation whose Chinese original has no public URL), or `original` (a site-authored page such as the Overview and Glossary) |
| `source_url` | official, external | URL of the Chinese original. For `official`, either `https://icpc.pku.edu.cn/tzgg/<id>.htm` or `https://icpc.pku.edu.cn/docs/YYYY-MM/<id>.pdf` |
| `source_published` | official (optional for external) | Date the official notice was published (`YYYY-MM-DD`), as shown on the official notice list |
| `source_dated` | no | Date printed on the document itself when it differs from `source_published` (`YYYY-MM-DD`) |

- The body links to the original with `> [Original Chinese version](<source_url>) (published Month D, YYYY)`. The annotation must include the publication date (and the document date when `source_dated` is set); `external` sources annotate the host instead, e.g. `(Tencent Docs form)`.
- `unattributed` pages carry `> _No public URL is available for the Chinese original of this announcement._` instead of a link.
- Every page must be listed in `sidebars.ts`.

Example:

```md
---
description: "Slot allocation plan for the 51st ICPC Asia Regional Contest (Xi'an), 17–18 October 2026: ..."
source_kind: official
source_url: "https://icpc.pku.edu.cn/tzgg/a9259fcfb12d4087b31bc1eef3490e79.htm"
source_published: "2026-08-29"
---
```

`npm run check:metadata` (run automatically by `npm run build`) validates the schema, duplicate source URLs, the body link and its date annotation, sidebar coverage, and the triage file below. It needs no network access.

### Tracking official notices

Two files under `sync/` drive the scheduled synchronization check:

- `sync/notices.json` — triage list for official notices of the current season that are deliberately not translated. `since` marks the first day of the season; every notice published on or after that date must be either translated (a page with the matching `source_url`) or listed here with `status: "pending"` (planned) or `"ignored"` (out of scope) and a `reason`. When a new season starts, update `season` and `since` and prune old entries.
- `sync/state.json` — content snapshots (SHA-256) of every tracked `official` source, generated by `npm run sync:update`. For notice pages the snapshot covers the page metadata/text and the attached PDF; for PDF sources it covers the file bytes.

`npm run sync` fetches the official notice index (`https://icpc.pku.edu.cn/tzgg/index.htm` and its pagination), compares it with the tracked pages and `sync/notices.json`, and checks every tracked source URL. It reports:

- new official notices that are neither translated nor triaged,
- official notice dates that differ from `source_published`,
- tracked notices that disappeared from the official index,
- official sources whose content changed since the recorded snapshot (or are missing from `sync/state.json`),
- unreachable sources and stale snapshot entries.

It exits `0` when clean, `1` on drift or metadata errors, and `2` when the official site cannot be fetched. Pass `--report <file>` to write the Markdown report to a file.

The `Sync official notices` workflow (`.github/workflows/sync-notices.yml`) runs this check every Monday at 02:00 UTC and on demand via `workflow_dispatch`. On drift it opens an issue titled **Official notice sync report** (or updates the existing one); when the check is clean again it closes that issue.

### Adding a notice

1. Translate the notice into `docs/51/` and add the front matter fields above plus the `> [Original Chinese version](...)` link.
2. List the page in `sidebars.ts` and link it from the Overview if it belongs in the season calendar.
3. For a notice that will not be translated, add an entry to `sync/notices.json` instead.
4. Run `npm run check:metadata` and `npm run sync:update` (which records the new snapshot), then `npm run build`.

## Accessibility and performance

- Images are lazy-loaded with explicit dimensions by Docusaurus; keep illustrations in WebP under `docs/51/assets/` (lossy q82–q90 keeps QR codes sharp at roughly 4× smaller sizes).
- Wide tables scroll inside the content column on small screens instead of widening the page; long links wrap.
- The theme provides a visible focus ring, a screen-reader-only hint for links that open in a new tab, and respects `prefers-reduced-motion`.
- `future.faster` is enabled (Rspack, SWC, Lightning CSS) for fast production builds.

## Brand and social assets

Brand assets live in `static/img/`:

| File | Purpose |
| :--- | :--- |
| `logo.svg` | Navbar mark (deep green badge with the EC monogram) |
| `favicon.ico`, `favicon-32x32.png`, `apple-touch-icon.png` | Browser and home-screen icons |
| `icon-192.png`, `icon-512.png` | Web app manifest icons (`static/manifest.webmanifest`) |
| `social-card.png` | 1200×630 Open Graph / Twitter preview image |

Brand colours: deep forest green `#1f3d33`, primary green `#1f6f54`, gold accent `#e0a458` / `#f0c987`.

## Credits

Maintained by [HKU Competitive Programming Community](https://github.com/hkucpc). Built with [Docusaurus](https://docusaurus.io/).
