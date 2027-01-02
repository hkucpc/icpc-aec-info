# ICPC Asia EC & CCPC Info

**Know the Contests. Know the Rules.**

An unofficial, community-driven English information site for the ICPC Asia EC region and the China Collegiate Programming Contest (CCPC). It publishes English translations of official notices — contest handbooks, rules, schedules, slot allocation plans, EC-Final notices, and CCPC contest notices — from [icpc.pku.edu.cn](https://icpc.pku.edu.cn/) and [ccpc.io](https://ccpc.io/) for international contestants, coaches, and volunteers.

> **Disclaimer:** This site is not affiliated with ICPC Asia EC, the ICPC Foundation, or the CCPC Organizing Committee. Translations are produced by volunteers and may contain errors. The official Chinese documents always take precedence.

## Site structure

| Section | Content |
| :--- | :--- |
| Overview (`docs/intro.mdx`) | Start Here links, the single 2026–27 season calendar covering both contests, rules and archive links, disclaimer |
| Glossary (`docs/glossary.mdx`) | Translation conventions and key ICPC Asia EC and CCPC terms |
| ICPC Asia EC Overview (`docs/icpc.mdx`) | Season structure, teams and eligibility, slots and qualification, format, and awards |
| ICPC Asia EC (`docs/icpc/51/`) | Online Contest handbook and announcements, regional slot allocation plans and invitation guides, EC-Final documents, Archive |
| CCPC Overview (`docs/ccpc.mdx`) | Season structure, eligibility, format, ranking, and awards |
| CCPC (`docs/ccpc/12/`, `docs/ccpc/rules/`) | Online Contest notice and handbook, 2026 Contest Schedule, Rules |

## Local development

Requires Node.js 20+ (CI uses the version in `.nvmrc`, currently Node 24).

```bash
npm install
npm run start          # local dev server
npm run typecheck      # TypeScript check
npm run check:metadata # validate source metadata (offline)
npm run build          # production build into build/ (runs check:metadata first)
npm run serve          # preview the production build
npm run sync           # fetch official ICPC Asia EC and CCPC sources and report drift
npm run sync:update    # refresh sync/state.json after reviewing changes
```

The site is deployed automatically to GitHub Pages by GitHub Actions on every push to `master`; pull requests run two checks: **Check metadata** (`npm run check:metadata`, offline) and **Test deployment** (`npm run typecheck` and `npm run build`). Because `npm run build` runs `check:metadata` first, both workflows reject pages with invalid source metadata. Workflows use least-privilege permissions, read-only checkout credentials, concurrency groups, job timeouts, and actions pinned to commit SHAs.

## Contributing

Contributions are welcome — translations, reviews, terminology fixes, and site improvements. See [CONTRIBUTING.md](CONTRIBUTING.md) for the translation workflow, source metadata schema, synchronization tooling, season rollover, and review process.

- [Request a translation](https://github.com/hkucpc/icpc-aec-info/issues/new?template=translation-request.yml)
- [Report a translation error](https://github.com/hkucpc/icpc-aec-info/issues/new?template=translation-error.yml)
- [Open issues](https://github.com/hkucpc/icpc-aec-info/issues)

## Accessibility and performance

- Images are lazy-loaded with explicit dimensions by Docusaurus; keep illustrations in WebP under the relevant season's `assets/` directory (lossy q82–q90 keeps QR codes sharp at roughly 4× smaller sizes).
- Wide tables scroll inside the content column on small screens instead of widening the page; long links wrap.
- The theme provides a visible focus ring, a screen-reader-only hint for links that open in a new tab, and respects `prefers-reduced-motion`.
- `future.faster` is enabled (Rspack, SWC, Lightning CSS) for fast production builds.

## Brand and social assets

Brand assets live in `static/img/`:

| File | Purpose |
| :--- | :--- |
| `logo.svg` | Navbar mark: deep green badge with white `I` and `C` joined by a gold `+` (ICPC + CCPC), no underline |
| `favicon.ico`, `favicon-32x32.png`, `apple-touch-icon.png` | Browser and home-screen icons |
| `icon-192.png`, `icon-512.png` | Web app manifest icons (`static/manifest.webmanifest`) |
| `social-card.png` | 1200×630 Open Graph / Twitter preview image |

Brand colours: deep forest green `#1f3d33`, primary green `#1f6f54`, gold accent `#e0a458` / `#f0c987`.

## Credits

Maintained by [HKU Competitive Programming Community](https://github.com/hkucpc). Built with [Docusaurus](https://docusaurus.io/).
