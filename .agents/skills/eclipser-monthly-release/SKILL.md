---
name: eclipser-monthly-release
description: Maintain and publish the Eclipser Chrome extension through a signed-in Brave visual selector audit, durable selector repair, automated checks, patch versioning, GitHub push, and Chrome Web Store submission. Use for monthly Eclipser maintenance, selector verification, patch releases, or recovery of a partially completed Eclipser release.
---

# Eclipser monthly release

Work only in the canonical checkout at `/Users/jacobjelen/Documents/iCloud Docs/CODE/Eclipser/Eclipser`.

Read `MAINTENANCE.md` completely before acting. Read `references/acceptance.md` before browser testing. Treat both as release gates.

## Execute

1. Inspect Git status, remote state, package versions, the previous verification report, and the Web Store status. Stop on unexplained edits or a conflicting Store submission.
2. Run the current automated checks and build before changing selectors.
3. Use Computer Use with the existing Brave profile. Reload the unpacked `dist` build, refresh each supported site, enable every built-in filter group, and visually inspect the rendered viewport.
4. Use page structure and computed styles only to diagnose remaining surfaces. Do not inspect personal content or mutate site data.
5. Repair selectors in `src/extension/presets.js` or narrowly scoped marker code. Prefer stable roles, IDs, `data-*` attributes, and semantic containers; avoid generated classes and personalized text.
6. Rebuild, reload, refresh, and repeat until every site passes. A browser error, login wall, loading placeholder, rate limit, or automation failure is a blocker, not a pass.
7. After complete visual evidence, make exactly one patch bump, update `CHANGELOG.md` and `SELECTOR_VERIFICATION.md`, then run `npm run package`, `npm audit --omit=dev`, and `npm audit`.
8. Audit all public Store metadata before submission, including screenshots and promotional images. Describe features naturally; do not include lists of supported sites, brands, locations, repeated keywords, or promotional rows of third-party logos. Chrome classifies these patterns as spam even when accurate.
9. Push the release commit to GitHub before uploading the exact recorded ZIP to the Chrome Web Store. Submit with automatic publishing enabled and verify the resulting dashboard status.
10. Return a site-by-site result, version, commit, checksum, Store status, and limitations. Fail closed: never publish with incomplete evidence.

Use bounded retries: at most three attempts over fifteen minutes for transient browser or site failures. Never discard unrelated work or perform destructive Git operations.
