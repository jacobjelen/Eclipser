# Changelog

## 2.1.2 — 2026-12-11

- Eclipser is now open source under the MIT license.
- The popup asks once for a Chrome Web Store review, 7 days after it is first opened. Dismissing or following the link hides it for good.

## 2.1.1 — 2026-12-03

- Netflix: hide the new seasonal "featured collection" banner (`entry-point-*`); preset version 8 pushes it to existing users.
- Store: neutral title without exclamation mark; filters screenshot uses example domains instead of real site names (response to second "Yellow Nickel" spam rejection on 2026-08-27).
- Add `npm run audit:snippets` for the monthly in-browser selector audit.
- Update dev dependencies (vite 8.4.1, eslint 10.16.0, vitest 4.1.12) to clear npm audit findings.

## Store metadata correction — 2026-08-27

- Replace the list of supported platform names in the Chrome Web Store description with a functional description of the preset categories.
- Replace the third-party logo strip in the legacy customization screenshot with an unbranded continuation of the original illustration.
- Add a release-process guardrail against lists of sites, brands, locations, or repeated keywords in public Store metadata.
- No extension code, permissions, privacy behaviour, or packaged files changed.

## 2.1.0 — 2026-08-24

### Fixed

- Preserve user settings when Chrome updates or restarts the extension.
- Migrate the old monolithic sync record to versioned per-domain records.
- Keep large custom selector collections safely in local storage instead of exceeding Chrome Sync item quotas.
- Correct weekday indexing, time comparisons, and schedules that cross midnight.
- Handle restricted Chrome pages and missing content scripts without unchecked messaging errors.
- Provide exact RGBA toolbar icon sizes and keep icon-loading failures from interrupting the extension.
- Generate stable custom selectors from semantic attributes and valid structural fallbacks.
- Reapply newly selected filters immediately.
- Replace destructive page removal with reversible CSS filtering and a full blocking overlay.
- Prevent later site styles from overriding active Eclipser filters.
- Hide current floating chat, messaging, composer, drawer, loading-skeleton, and footer surfaces that sit outside the main feed containers.

### Updated

- Refresh built-in Facebook, LinkedIn, YouTube, Amazon, X, and Netflix selector presets.
- Retire the built-in eBay preset and remove it from existing settings during migration.
- Combine each filter group's status icon and name: single-click toggles filtering and double-click renames the group.
- Support LinkedIn's semantic feed layout, Amazon's current modular grid, and Netflix's numbered carousel rows.
- Add lightweight structural markers for Facebook's home feed and X's composer without relying on generated class names.
- Add `x.com` while retaining `twitter.com` as an alias.
- Replace jQuery and whole-document mutation polling with native CSS and a targeted Netflix observer.
- Replace Create React App 4 with Vite, esbuild, React 19, ESLint 10, and Vitest.
- Redesign the popup with accessible buttons, clearer states, inline errors, and a reliable reset confirmation.
- Reduce the production package to the runtime files actually used by the extension.

### Privacy and security

- Keep all logic inside the extension package; no remote code is loaded.
- Add a public privacy policy, store disclosure text, and permission justifications.
- Confirm zero known npm vulnerabilities in both production and full dependency trees at release time.
