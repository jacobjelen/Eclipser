# Monthly maintenance and release

This is the durable operating procedure for Eclipser's monthly selector audit and patch release. The canonical checkout is this repository; the other Eclipser folders beside it are historical only.

## Schedule and scope

- Run on the first day of every month in `Europe/Prague`.
- Audit the built-in presets for Facebook, LinkedIn, YouTube, Amazon, X, and Netflix in the publisher's signed-in browser profile. Either reload the unpacked `dist` build, or run `npm run audit:snippets` and inject `release/audit/<preset>.js` on each page (same selectors and markers as the content script, all groups on).
- Inspect only page structure, selector matches, computed visibility, and Eclipser UI state. Do not read, copy, or modify account content, messages, history, cookies, recommendations, or settings unrelated to Eclipser.
- A successful run always creates the next patch release, even when no selector change is required. For example, `2.1.0` becomes `2.1.1`, then `2.1.2`.

## Non-negotiable release gates

Do not claim success or publish unless every gate passes:

1. The Git worktree contains no unrelated or unexplained edits. Update from `origin/master` using a non-destructive fast-forward only.
2. The browser is controllable and the expected profile is signed in.
3. Every supported site is tested with every built-in filter group active. Refresh after reloading the extension.
4. Visual inspection confirms the expected chrome remains and distracting page surfaces are absent. Use the site-specific acceptance contract in `.agents/skills/eclipser-monthly-release/references/acceptance.md`.
5. Selector match counts and computed visibility support the visual result. A browser error page, login page, consent wall, rate-limit page, empty loading state, or stale screenshot is not evidence.
6. `npm run package`, `npm audit --omit=dev`, and `npm audit` pass. The ZIP opens cleanly and its version matches `package.json`, `package-lock.json`, and `public/manifest.json`.
7. `SELECTOR_VERIFICATION.md` and `CHANGELOG.md` record the date, pages checked, result, release ZIP, and SHA-256.
8. Public Store metadata describes functionality in natural language and contains no lists of supported sites, brands, locations, repeated search terms, or promotional rows of third-party logos.
9. The release commit is pushed to GitHub before uploading the identical ZIP to the Chrome Web Store.
10. The Web Store dashboard confirms the new version was submitted for review with automatic publishing enabled.

“100% verified” means every gate above passed for every supported page visible in the current Brave profile during that run. It does not imply coverage of unseen A/B experiments, logged-out variants, other countries, or future site changes.

## Agentic loop

1. **Preflight:** read the project skill, inspect Git status and current versions, fetch safely, and confirm the Web Store has no conflicting draft or pending submission.
2. **Baseline:** run the automated checks and build the current version. Reload `dist` in Brave.
3. **Observe:** test one supported site at a time. Capture a before/after screenshot, selector match counts, computed visibility, URL class, and timestamp without recording personal content in notes.
4. **Repair:** when a surface remains visible, inspect stable semantic attributes and layout roles; update the narrowest durable selector or structural marker. Avoid generated class names and text tied to personal content.
5. **Rebuild and repeat:** rerun relevant tests, rebuild, reload, refresh, and visually recheck the failing site plus a regression pass across all sites. Limit transient retries to three attempts over fifteen minutes.
6. **Release:** after all sites pass, calculate the next version with `npm run bump:patch -- --next`, set it explicitly with `npm run bump:patch -- <version>`, update evidence and changelog, and run all release gates again.
7. **Publish:** audit the Store copy for keyword spam, commit `Release <version>`, push `master`, upload `release/eclipser-<version>.zip`, submit for review, enable automatic publishing, and read back the resulting status.
8. **Report:** record the version, commit, ZIP checksum, site-by-site result, Store status, and any limitations. On failure, leave no Web Store submission and report the exact recovery step.

## Recovery and idempotency

- Never reset, discard, overwrite, or merge unrelated user changes.
- Never bump twice after a partial run. Reuse the target version already recorded in the worktree and rerun the gates.
- Never upload a different archive from the one whose checksum is recorded and whose source commit was pushed.
- If GitHub push succeeds but Store submission fails, retain the release commit and ZIP, then retry only the Store step after verifying the same checksum.
- If a site cannot be validated after bounded retries, do not release. Preserve useful selector fixes locally and report the blocker.

## Store publishing via API

Run the **Publish to Chrome Web Store** GitHub Action (manual dispatch) on `master`. It builds the ZIP, prints its SHA-256, uploads it with Chrome Web Store API v2 and submits it for review (`scripts/publish-store.mjs`). Tick *status_only* to just read the review status. Repo secrets: `CWS_CLIENT_ID`, `CWS_CLIENT_SECRET`, `CWS_REFRESH_TOKEN`, `CWS_PUBLISHER_ID`. Listing text and images still change only in the dashboard.
