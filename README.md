# Marhabaa
A lightweight, customizable, cross-browser homepage inspired by the Bonjourr Safari extension.

## Motivation
The [Bonjourr extension](https://github.com/victrme/Bonjourr) has been [deprecated](https://ko-fi.com/post/On-why-we-wont-be-renewing-our-Apple-Developer-ac-W7W31WQTJ5). I was looking for a 1:1 replacement for a customizable homepage not just in Safari, but across other browsers, too. Hence Marhabaa, an independent project named after the Arabic greeting *marhaba*, with a doubled final ‘a’ as a nod to its inspiration. Marhabaa is not affiliated with Bonjourr.

## Functional specifications
Marhabaa provides the following features:
- Displays a peaceful, non-intrusive background image from Unsplash. The image rotates and is picked based on time of day.
- Greets the user based on time of day (Good morning, Good afternoon, Good evening).
- Displays basic weather and temperature at the user's location.
- Displays a search row that links to a search provider of choice, with a picklist (by default: DuckDuckGo).
- Displays user's favorite bookmarks with their large favicon, sorted alphabetically in rows.

## Technical specifications
The whole package must be one self-contained index.html file that the browser can read when opening a new tab.

## Getting started
Download `index.html` and open it in a modern browser, or serve it from an HTTPS static host. No build, package manager, or backend is required. For local testing, run `python3 -m http.server 8000` in the repository and open `http://localhost:8000/index.html`.

To use it as a homepage, configure your browser to open the page URL where supported. Replacing the native new-tab page may require a separate browser-specific extension; this project does not provide one. Local file URLs can have browser-dependent storage, location permissions, and cross-origin request behavior.

## First implementation
- Local-time greetings and a small rotating collection of remote Unsplash images (two per time period), with an offline gradient fallback.
- Optional local weather from Open-Meteo, with Celsius readings and manual coordinates as a fallback. Location is requested only after opting in. Review the service's terms before commercial use.
- Search provider selection, defaulting to DuckDuckGo.
- Alphabetically ordered favorites with direct website favicon requests and letter fallbacks. Add, edit, remove, import, and export favorites in Settings.
- Preferences stored locally when browser storage is available; no account or sync.

The HTML is self-contained as application code, not as offline data. Images, favicons, and weather require network access and expose normal request metadata to their respective hosts. A standalone web page cannot directly read native browser bookmarks. Imported bookmarks are flattened, and not all websites expose a high-resolution favicon at their root.

## Manual acceptance checks
- Open the page at desktop and mobile widths; verify keyboard access and readable contrast.
- Verify greetings and image rotation across time-period and date boundaries, and the fallback with the network disabled.
- Select each search provider and submit a query containing spaces, Unicode, and reserved characters.
- Enable weather, allow or deny location permission, try manual coordinates, refresh, and disable weather; check network failure behavior.
- Add, edit, remove, import, and export bookmarks; verify alphabetical sorting, duplicate handling, invalid URL rejection, missing icons, and persistence after reload.
- Repeat in Safari, Chrome, Edge, and Firefox using both local files and a static HTTP(S) origin where supported.

These checks are pending browser execution.
