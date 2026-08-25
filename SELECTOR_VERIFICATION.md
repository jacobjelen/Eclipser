# Selector verification — 2.1.0

Checked on August 25, 2026 in the publisher's Brave profile after repeatedly rebuilding and reloading the unpacked production extension.

The checks inspected only page structure, selector match counts, and computed visibility. They did not read cookies, browsing history, storage, messages, post text, viewing history, or recommendations.

Every built-in selector also passes a browser syntax test. Automated checks cover specificity-fallback generation, Netflix row classification, settings migration, scheduling, storage limits, domain aliases, and selector creation.

## Signed-in live-site evidence

| Preset | Page checked | Result | Notes |
| --- | --- | --- | --- |
| Facebook | Signed-in home | Confirmed visually | The first pass exposed a role-less central feed and floating chat shortcuts. A home-only structural marker and geometry-scoped chat markers now hide the complete page below Facebook's top bar. |
| LinkedIn | Signed-in feed | Confirmed visually | Feed, side columns, social actions, and the redesigned messaging drawer are hidden. The final viewport contains only LinkedIn's top navigation and an empty background. |
| YouTube | Signed-in home | Confirmed visually | All six filter groups were enabled in the popup. Home recommendations, both guide variants, ads, comments, related results, metadata, and thumbnails are filtered; only the masthead remains on Home. |
| Amazon | Signed-in `amazon.co.uk` home | Confirmed visually | The current `gwm-Deck`, modular grids, banner carousels, recommendation footer, and footer are hidden. Only Amazon's two navigation bars remain. |
| X | Signed-in home timeline | Confirmed visually | Timeline, composer, left navigation, right column, Grok drawer, chat drawer, trending, and follow suggestions are hidden. A cooldown retry after X temporarily returned HTTP 429 confirmed that only the timeline tab bar remains. |
| Netflix | Signed-in browse page | Confirmed visually | Billboard, classified rows, numbered loading skeletons, and member footer are hidden. Only Netflix's top navigation remains. |

## Release smoke test

The popup and toolbar icon were also checked in Brave. All built-in groups were confirmed active, including the two YouTube groups that are inactive by default; the popup rendered without errors and every tested page had the final selector stylesheet injected.

Publishing artifact: `release/eclipser-2.1.0.zip`  
SHA-256: `c9ebee44dc4c7cc1beac512f0c188e76cf8358973bedcd823a3f7961eb35b2cd`

If a site runs a different experiment, use **Add New Filter** as an immediate local fallback and record the failing page and filter group for the next preset refresh.
