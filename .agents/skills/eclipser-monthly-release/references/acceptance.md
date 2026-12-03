# Visual acceptance contract

Test the signed-in home or browse surface for each preset after reloading the current `dist` build and refreshing the tab. Enable every built-in group, including groups that are inactive by default.

| Preset | Required visible result |
| --- | --- |
| Facebook | Only Facebook's top navigation remains; the central feed, side rails, composer, stories/reels, floating chat shortcuts, and messaging surfaces are absent. |
| LinkedIn | Only LinkedIn's top navigation and empty page background remain; feed, side columns, social actions, and messaging drawer are absent. |
| YouTube | On Home, only the masthead remains; recommendations, both guide variants, ads, comments, related results, metadata, and thumbnails are absent. |
| Amazon | Only Amazon's navigation bars remain; modular home grids, banners, carousels, recommendations, and footer are absent. Test the signed-in regional Amazon domain currently used by the profile. |
| X | Only the timeline tab bar may remain in the content area; timeline, composer, left navigation, right column, Grok/chat drawers, trends, and follow suggestions are absent. |
| Netflix | Only Netflix's top navigation remains; billboard, seasonal featured-collection banners, content rows, numbered/loading rows, and member footer are absent. |

For every site, save a screenshot and record:

- timestamp and non-sensitive URL class (for example, `signed-in home`);
- all filter groups active;
- selector match counts by group;
- computed visibility of representative matched elements;
- visual pass/fail and any allowed remaining surface.

Do not use screenshots that expose personal content in the repository. Keep raw screenshots in the local run artifact area and commit only the written, non-sensitive verification summary.

