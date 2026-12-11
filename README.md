# Eclipser

Eclipser is a free, open-source, privacy-friendly Chrome extension for hiding distracting page sections, blocking entire sites, and keeping those rules on a schedule.

[Install from the Chrome Web Store](https://chromewebstore.google.com/detail/eclipser-block-feeds-hide/kohioonehhfdggidjcpifjagdcjlkkfb)

![Eclipser popup with filters for the current site](store-assets/screenshots/01-filters.jpg)

## What it does

- Hides feeds, recommendations, comments, sidebars, and other distracting sections.
- Includes presets for Facebook, LinkedIn, YouTube, Amazon, X, and Netflix.
- Lets users select and hide an element on any ordinary website.
- Blocks a configured site behind a calm Eclipser screen.
- Enables filtering only on selected weekdays and times.
- Stores settings in Chrome Storage; oversized custom filters fall back safely to local storage.

Eclipser has no analytics, advertising, developer server, or remotely hosted code. See [PRIVACY.md](PRIVACY.md).

## Version 2.1.0

This release revives the original extension with a current Manifest V3 implementation. It replaces the obsolete Create React App and jQuery runtime, fixes settings loss during updates, repairs overnight and weekday scheduling, adds `x.com`, refreshes built-in selectors, and adds automated migration and browser-behaviour checks.

Existing settings from the legacy `settings` storage item are migrated automatically. Built-in selector definitions are refreshed while user-created domains, custom filters, titles, and active states are preserved. The retired eBay preset is removed during migration without affecting manually created domains.

See [CHANGELOG.md](CHANGELOG.md) and [SELECTOR_VERIFICATION.md](SELECTOR_VERIFICATION.md) for the detailed release evidence.

Monthly selector audits and patch releases follow the fail-closed workflow in [MAINTENANCE.md](MAINTENANCE.md).

## Development

Requirements: Node.js 22 or newer and Chrome 102 or newer.

```sh
npm install
npm run check
```

Useful commands:

```sh
npm run dev       # popup development server
npm test          # regression tests
npm run build     # production extension in dist/
npm run package   # release/eclipser-2.1.0.zip
```

To test the production build in Chrome:

1. Open `chrome://extensions`.
2. Enable **Developer mode**.
3. Choose **Load unpacked** and select the generated `dist` folder.
4. Test the popup and filtering on a normal web page.

The upload ZIP contains only production assets. Source maps, test pages, development dependencies, and repository files are excluded.

## Architecture

- `src/extension/content.js` applies filters, blocking, scheduling, and element selection without jQuery.
- `src/extension/background.js` handles migration, schedule alarms, icon state, and tab refreshes.
- `src/extension/storage.js` owns the versioned, sharded Chrome Storage format.
- `src/extension/presets.js` contains the built-in selector presets.
- `src/App.jsx` and `src/components/` contain the popup.
- `scripts/` contains deterministic build and packaging checks.

## Support

[Report a bug or request a feature](https://github.com/jacobjelen/Eclipser/issues/new).

## License

[MIT](LICENSE). Free, and it will stay free.
