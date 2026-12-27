# Marhabaa
A lightweight, customizable, cross-browser homepage inspired by the Bonjourr Safari extension.

## Motivation
The [Bonjourr extension](https://github.com/victrme/Bonjourr) has been [deprecated](https://ko-fi.com/post/On-why-we-wont-be-renewing-our-Apple-Developer-ac-W7W31WQTJ5). I was looking for a near-replacement with a customizable homepage not just in Safari, but across other browsers, too. Hence Marhabaa, an independent project named after the Arabic greeting *marhaba*, with a doubled final ‘a’ as a nod to its inspiration. Marhabaa is not affiliated with Bonjourr.

## Functional specifications
Marhabaa provides the following features:
- Displays a peaceful, procedurally generated ambient background. Its colors gradually follow the local system clock through dawn, day, dusk, and night, with slow, optional animation.
- Greets the user based on time of day (Good morning, Good afternoon, Good evening).
- Displays a search row with a choice of web search providers or AI assistants (by default: DuckDuckGo).
- Displays the user's favorite bookmarks alphabetically in rows, with locally cached favicons, downloaded when adding or importing favorites where needed, and generated letter fallbacks.

## Technical specifications
The whole package must be one self-contained index.html file that the browser can read when opening a new tab. The homepage opens and renders without internet connectivity or location permissions. Downloading missing favicons, searching, and navigating to external websites require connectivity.

## Getting started
Download `index.html` and open it in a modern browser, or serve it from an HTTPS static host. No build, package manager, or backend is required. For local testing, run `python3 -m http.server 8000` in the repository and open `http://localhost:8000/index.html`.

To use it as a homepage, configure your browser to open the page URL where supported. Replacing the native new-tab page may require a separate browser-specific extension; this project does not provide one. Local file URLs can have browser-dependent storage behavior. For guaranteed offline launch, keep a local copy; a remote HTTPS URL is not guaranteed to load without a network connection.

## Implementation
- Local-time greetings and layered procedural CSS gradients, with no photographs or external assets. Color palettes interpolate smoothly according to local clock time: night until 04:30, dawn at 06:00, day by 09:00, dusk at 18:30, and night by 21:00. These are fixed artistic time anchors, not calculated astronomical sunrise or sunset.
- Slow gradient drift (110- and 145-second animation legs) with a persistent animation toggle, hidden-tab pausing, and support for the system reduced-motion preference.
- Search provider selection, defaulting to DuckDuckGo. ChatGPT and Claude accept prompts through URL query parameters; no API keys, SDKs, or background requests are used. The destination site controls sign-in, prompt submission, and whether live web search is used. These browser deep links are not a guaranteed API contract and may change. Prompts are passed in the navigation URL; avoid entering sensitive information that should not appear in browser history.
- Alphabetically ordered favorites with locally embedded PNG favicons from HTML imports or on-demand downloads via [Icon Horse](https://icon.horse/), and letter fallbacks. Add, edit, remove, import, and export favorites in Settings.
- Preferences stored locally when browser storage is available; no account or sync.

The homepage generates its own background and never contacts weather services. No favicon requests are made on page load. Adding, editing, or importing a favorite queues missing icons for eligible hostnames; the Settings button **Download missing favicons** also handles existing favorites or retries failures. Embedded or previously cached icons take precedence. Downloads use the Icon Horse HTTPS API (64 px PNG, no API key), with one request per normalized hostname per queue, sequential rate limiting, and a timeout. Only the hostname (without path, query, or port) is sent, alongside normal connection metadata such as IP address; obvious private/local hostnames and IP literals are skipped, but the heuristic cannot guarantee that every remaining DNS name is public. The service may impose usage limits. Its [API documentation](https://icon.horse/docs.html) describes CORS and rate limits. A restrictive content security policy permits connections only to Icon Horse and blocks remote image subresources. A standalone web page cannot directly read native browser bookmarks. Imported bookmarks are flattened; only inline PNG icons up to 32 KiB encoded per icon are retained. Existing search and bookmark preferences are preserved, and obsolete location settings are discarded on load. Successfully downloaded icons are stored as inline PNG data in the existing browser localStorage and included in bookmark exports. If storage quota is exceeded, the existing storage warning appears and persistence may fail; the page remains usable with in-memory icons until closed.

## Manual acceptance checks
- Open the page at desktop and mobile widths; verify keyboard access and readable contrast.
- Verify greetings and continuous palette interpolation across the clock anchors and midnight; confirm that the page remains usable with networking disabled.
- Verify slow background motion, the persistent animation toggle, reduced-motion behavior, and hidden-tab pausing.
- Inspect the network panel on page load: there should be no external subresource or API requests. Add or import bookmarks with missing icons and verify only Icon Horse is contacted, hostname-only requests are deduplicated, and no requests are made for obvious local/IP hosts.
- Reload with networking disabled to verify cached icons persist; try an unavailable icon, manually retry, and verify the generated letter fallback. Verify a same-host favorite reuses the saved icon and a changed hostname does not retain the old icon.
- Select each search provider and submit a query containing spaces, Unicode, and reserved characters. For ChatGPT and Claude, verify the intended prompt arrives intact, the labels adapt to the selected provider, and the choice persists on reload. Confirm there are no provider requests until submitting.
- Add, edit, remove, import, and export bookmarks; verify alphabetical sorting, duplicate handling, invalid URL rejection, embedded PNG icons, letter fallbacks, and persistence after reload.
- Repeat in Safari, Chrome, Edge, and Firefox using both local files and a static HTTP(S) origin where supported.

These checks are pending browser execution.
