## Summary

<!-- What does this PR change, and why? Link the issue it closes, e.g. "Closes #12". -->

Closes #

## Checklist

- [ ] `npm run check:metadata` passes
- [ ] `npm run build` passes

### Translation PRs

- [ ] Source metadata is filled in (`source_kind`, `source_url`, `source_published`, and `source_dated` when the document date differs)
- [ ] The `> [Original Chinese version](...)` link matches `source_url` and includes the publication date
- [ ] Terminology follows the [Glossary](docs/glossary.mdx); American spelling, ASCII hyphens, and `UTC+8`
- [ ] The page is listed in `sidebars.ts` and, if it belongs on the season calendar, linked from `docs/intro.mdx` (or `docs/ccpc.mdx` for CCPC)
- [ ] `npm run sync:update` has been run if an official source was added or changed
- [ ] No conditions, deadlines, or exceptions from the official document were dropped
