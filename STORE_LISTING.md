# Chrome Web Store submission — Eclipser 2.1.1

## Title

`Eclipser: Hide Distracting Feeds` (from `manifest.json`). No exclamation marks or keyword strings.

## Single purpose

Eclipser gives users direct control over distracting website content by hiding selected page sections or blocking configured sites on a user-defined schedule.

## Short description

Hide distracting feeds and page sections, block time-wasting sites, and browse with intention.

## Detailed description

Eclipser helps you remove the parts of websites that pull your attention away from what you intended to do.

Privacy disclosure: Eclipser processes the address and page structure of sites you visit to apply your filters. It stores chosen domains, CSS selectors, filter states, and schedule preferences in Chrome Storage, including Chrome Sync where available. This data is not sent to Eclipser or third parties and is never used for advertising, analytics, or profiling.

Main features:

- Hide feeds, recommendations, comments, sidebars, pop-ups, and other distracting sections.
- Start quickly with built-in presets for common social, video, shopping, and streaming layouts.
- Point at an element on any normal website and click to create your own filter.
- Block an entire configured site behind a calm Eclipser screen.
- Set active weekdays and times, including schedules that cross midnight.
- Pause all filtering instantly from the extension popup.

Eclipser is private by design. It has no account, ads, telemetry, analytics, developer server, or remotely hosted code. Your settings stay in Chrome Storage. See the full privacy policy for details.

Version 2.1 modernizes the extension, preserves and migrates existing settings, refreshes site selectors, improves performance, and fixes scheduling and messaging errors.

Focus is a superpower. Keep the useful parts of the web and hide the rest.

## Category and URLs

- Suggested category: **Productivity**
- Homepage: `https://github.com/jacobjelen/Eclipser`
- Support: `https://github.com/jacobjelen/Eclipser/issues`
- Privacy policy: `https://github.com/jacobjelen/Eclipser/blob/master/PRIVACY.md`

## Permission justifications

### Site access: `*://*/*`

Eclipser's user-facing purpose is to filter or block distracting content on any website the user configures. The content script reads the current hostname and page structure only inside the browser, applies CSS selectors, and supports the user-initiated element picker. No page data is transmitted to the developer or a third party.

### `storage`

Stores user-created CSS selectors, configured domains, filter states, and schedule preferences. Chrome Sync is used within conservative per-item and total budgets; oversized domain records remain in local Chrome storage.

### `alarms`

Checks schedule boundaries and keeps the toolbar icon and open pages aligned with the user's active-time settings. No notifications or external requests are generated.

## Privacy practices answers

- User data handled: **Web browsing activity** (the current hostname) and **Website content** (page structure and element attributes needed to match or create selectors).
- Data use: **App functionality only**.
- Data sold or transferred to third parties: **No**.
- Data used for advertising, profiling, creditworthiness, or lending: **No**.
- Human access to user data: **No**.
- Remotely hosted code: **No**.
- Limited Use certification: **Yes**.

The dashboard answers, store description, and `PRIVACY.md` must remain identical in substance. Current policy requires disclosure even for data handled only locally or through Chrome Sync.

Keep the public description focused on functionality. Do not include lists of supported sites or brands; Chrome Web Store rejected 2.1.0 twice on 2026-08-27 for spam ("Yellow Nickel"), including after the site list was removed from the description. Keep site names out of the title, description and images.

## Assets

- ZIP icon: PNG, exactly 128×128.
- Required small promo tile: PNG or JPEG, exactly 440×280.
- Screenshots: at least one, up to five, each 1280×800 or 640×400 with square corners and no padding.
- Optional marquee: PNG or JPEG, exactly 1400×560.

Use the four current screenshots that show the 2.1.0 filter controls, schedule view, blocking screen, and unbranded customization artwork. Do not reuse screenshots of the old UI or promotional graphics containing rows of third-party names or logos.

## Publisher checklist

- [ ] Run `npm ci` on a clean checkout.
- [ ] Run `npm run check` and confirm all gates are green.
- [ ] Run the signed-in smoke checklist in `SELECTOR_VERIFICATION.md`.
- [ ] Run `npm run package` and upload `release/eclipser-2.1.1.zip` to the existing item.
- [ ] Paste the listing copy and permission justifications above.
- [ ] Upload current screenshots and the small promo tile.
- [ ] Set the privacy policy URL and complete the Privacy practices disclosures exactly as documented.
- [ ] Confirm the existing item ID remains `kohioonehhfdggidjcpifjagdcjlkkfb`.
- [ ] Choose staged publishing if available, review the draft, then submit for review.

Official references: [listing fields](https://developer.chrome.com/docs/webstore/cws-dashboard-listing), [image requirements](https://developer.chrome.com/docs/webstore/images), [user-data policy](https://developer.chrome.com/docs/webstore/program-policies/user-data-faq), and [Manifest V3 remote-code requirements](https://developer.chrome.com/docs/webstore/program-policies/mv3-requirements).
