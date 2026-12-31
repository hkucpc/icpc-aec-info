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
npm run start      # local dev server
npm run typecheck  # TypeScript check
npm run build      # production build into build/
npm run serve      # preview the production build
```

The site is deployed automatically to GitHub Pages by GitHub Actions on every push to `master`; pull requests run a test deployment.

## Editing and translation conventions

- Add a `description` to every page's front matter — it is used for search results and social previews.
- Keep terminology consistent with the [Glossary](docs/glossary.mdx): *Online Contest*, *EC-Final*, *ICPC Asia EC Committee*, *bonus slots*, *team captain*, *team leader*, *Mainland China*, *Hong Kong and Macao*.
- Use American spelling, ASCII hyphens, and state times as `UTC+8`.
- Escape MDX-sensitive characters (`_`, `{`, `}`) in table cells.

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
