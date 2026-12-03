# Selector verification — 2.1.1

Checked 2026-12-03 in the publisher's signed-in Chrome profile (Claude in Chrome). Method: `npm run audit:snippets`, then each `release/audit/<preset>.js` injected on the page. It applies the same preset selectors, CSS builder and site markers as the content script, with every filter group on. Raw before/after screenshots are kept outside the repo.

| Preset | Page | Result | Match counts by group |
| --- | --- | --- | --- |
| Facebook | signed-in home | Pass: only top bar remains | feed 2, post 1, nav 1, chat 5, right 1 |
| LinkedIn | signed-in feed | Pass: only top nav remains | feed 1, social 30, messaging 1, left 1, right 1 |
| YouTube | signed-in home | Pass: only masthead remains | recommended 4, nav 2, thumbnails 32, info 1, comments 1, related 3 |
| Amazon | signed-in amazon.co.uk home | Pass: only nav bars remain (plus Amazon's cookie/address prompts) | recommendations 12, banners 1, footer 1 |
| X | signed-in home | Pass: only timeline tabs remain | feed 3, nav 1, right 5 |
| Netflix | signed-in browse | **Fixed**: seasonal "featured collection" banner was visible; added `[data-uia="entry-point-background"]`, `[data-uia="entry-point-carousel"]` | featured 1, continueWatching 1, myList 1, recommendations 22 |

Limitation: the injection runs in the page, not the extension's isolated world. It verifies selectors and markers, not extension install/messaging.

Release ZIP: `release/eclipser-2.1.1.zip`  
SHA-256: `df3414b1474c611adeb961c367009d88d306b3917c5d357bb36abdd2dd48ab21`
