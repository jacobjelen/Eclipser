# Eclipser Privacy Policy

Effective date: August 24, 2026

## Plain-language summary

Eclipser processes the hostname and page structure of websites you visit so it can apply the filters you configure. It stores your chosen domains, CSS selectors, filter states, and schedule preferences in Chrome Storage, including Chrome Sync where available. Eclipser does not send this data to the developer or to any third party.

## Data Eclipser handles

Eclipser handles only the information necessary to provide its visible filtering features:

- The current website hostname, used in memory to find the matching configuration.
- Website structure and element attributes, inspected in the browser to find elements that match a filter.
- A CSS selector when you explicitly use **Add New Filter**. A selector can contain an element ID, class, or accessibility label supplied by the website.
- Your saved domains, filters, on/off or blocked states, reminder preference, and schedule.

Eclipser does not read or store passwords, authentication cookies, form contents, personal messages, payment details, or full browsing history. It does not take screenshots or record page text.

## Storage and retention

Settings small enough for Chrome Sync are stored through `chrome.storage.sync`, which may synchronize them through the Google account signed into Chrome. Oversized per-domain filter settings are stored through `chrome.storage.local` on the device. The popup also keeps, on the device only, the date it was first opened and whether you dismissed the one-time review request. This behavior is provided by Chrome and is subject to Google's privacy terms.

Settings remain until you delete a filter or domain, choose **Reset all settings and domains**, clear the extension's storage, or uninstall the extension. Eclipser has no developer-operated database.

## Sharing, analytics, and advertising

Eclipser does not transmit, sell, share, or disclose user data to the developer, advertisers, data brokers, analytics providers, or other third parties. It contains no analytics, telemetry, advertising, affiliate tracking, or developer-controlled network service.

Websites you visit continue to operate under their own privacy policies. Eclipser changes only what your browser displays; it does not prevent a website from making its normal network requests.

## Permission use

- **Site access on all websites:** required to apply user-configured filters and blocking on any site. Processing occurs inside the visited page.
- **Storage:** required to save filters, domains, and schedule preferences.
- **Alarms:** required to update scheduled filtering and the toolbar icon at the correct time.

Eclipser requests no browsing-history, cookies, identity, notifications, downloads, clipboard, or network-request permissions.

## Limited Use disclosure

Eclipser's use of information received from Google APIs adheres to the [Chrome Web Store User Data Policy](https://developer.chrome.com/docs/webstore/program-policies/user-data), including the Limited Use requirements. Information is used only to provide and improve Eclipser's single purpose: user-controlled distraction filtering. It is not used for advertising, profiling, creditworthiness, lending, or any unrelated purpose. User data is not made available for human reading.

## Changes

If Eclipser's data handling changes, this policy and the Chrome Web Store disclosure will be updated before the changed collection begins. Material changes will be disclosed prominently to users as required.

## Contact

Questions and privacy requests can be submitted through the [Eclipser issue tracker](https://github.com/jacobjelen/Eclipser/issues/new).
