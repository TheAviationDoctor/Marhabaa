# Marhabaa
A lightweight, customizable, cross-browser homepage inspired by the Bonjourr Safari extension.

## Motivation
The [Bonjourr extension](https://github.com/victrme/Bonjourr) has been [deprecated](https://ko-fi.com/post/On-why-we-wont-be-renewing-our-Apple-Developer-ac-W7W31WQTJ5). I was looking for a near-replacement with a customizable homepage not just in Safari, but across other browsers, too. Hence Marhabaa, an independent project named after the Arabic greeting *marhaba*, with a doubled final ‘a’ as a nod to its inspiration. Marhabaa is not affiliated with Bonjourr.

## Functional specifications
Marhabaa provides the following features:
- Displays a peaceful, procedurally generated ambient background. Its colors gradually follow the local system clock through dawn, day, dusk, and night, with slow animation that respects the system reduced-motion preference.
- Greets the user based on time of day (Good morning, Good afternoon, Good evening), with an optional name displayed only when the encrypted personal profile is unlocked.
- Displays a search row with a choice of web search providers or AI assistants (by default: DuckDuckGo).
- Displays the user's favorite bookmarks alphabetically in rows, with locally cached favicons, downloaded when adding or importing favorites where needed, and generated letter fallbacks.

## Technical specifications
The whole package must be one self-contained index.html file that the browser can read when opening a new tab. The homepage code and cached data need no network or location permissions to render. A remotely hosted HTML document still needs to load; offline launch of that URL is not guaranteed. Downloading missing favicons, synchronizing a published profile, searching, and navigating to external websites require connectivity.

## Getting started
Download `index.html` and open it in a modern browser, or serve it from an HTTPS static host. No build, package manager, or backend is required. For local testing, run `python3 -m http.server 8000` in the repository and open `http://localhost:8000/index.html`.

To use it as a homepage, configure your browser to open the page URL where supported. Replacing the native new-tab page may require a separate browser-specific extension; this project does not provide one. Local file URLs can have browser-dependent storage behavior. For guaranteed offline launch, keep a local copy; a remote HTTPS URL is not guaranteed to load without a network connection.

## Implementation
- Local-time greetings and layered procedural CSS gradients, with no photographs or external assets. Color palettes interpolate smoothly according to local clock time: night until 04:30, dawn at 06:00, day by 09:00, dusk at 18:30, and night by 21:00. These are fixed artistic time anchors, not calculated astronomical sunrise or sunset.
- Slow gradient drift (110- and 145-second animation legs) with hidden-tab pausing and support for the system reduced-motion preference. The previous per-profile animation toggle has been removed; its legacy field remains in profile data for compatibility.
- Search provider selection, defaulting to DuckDuckGo. ChatGPT and Claude accept prompts through URL query parameters; no API keys, SDKs, or background requests are used. The destination site controls sign-in, prompt submission, and whether live web search is used. These browser deep links are not a guaranteed API contract and may change. Prompts are passed in the navigation URL; avoid entering sensitive information that should not appear in browser history.
- Alphabetically ordered favorites with locally embedded PNG favicons from HTML imports or on-demand downloads via [Icon Horse](https://icon.horse/), and letter fallbacks. Add, edit, remove, and import favorites using the bottom-right Settings cog. Clicking the selected cog again closes Settings.
- Ordinary local mode stores preferences and favorites in localStorage. Optional encrypted profile mode stores a non-extractable Web Crypto key and an authenticated encrypted snapshot in IndexedDB. No account or backend is required.

The homepage generates its own background and never contacts weather services. No favicon requests are made on page load. Adding, editing, or importing a favorite queues missing icons for eligible hostnames; the Settings button **Download missing favicons** also handles existing favorites or retries failures. Embedded or previously cached icons take precedence. Downloads use the Icon Horse HTTPS API (64 px PNG, no API key), with one request per normalized hostname per queue, sequential rate limiting, and a timeout. Only the hostname (without path, query, or port) is sent, alongside normal connection metadata such as IP address; obvious private/local hostnames and IP literals are skipped, but the heuristic cannot guarantee that every remaining DNS name is public. The service may impose usage limits. Its [API documentation](https://icon.horse/docs.html) describes CORS and rate limits. A restrictive content security policy permits connections to the same origin for encrypted profile synchronization and to Icon Horse for explicit favicon downloads, and blocks remote image subresources. A standalone web page cannot directly read native browser bookmarks. Imported bookmarks are flattened; only inline PNG icons up to 32 KiB encoded per icon are retained. Existing search and bookmark preferences are preserved, and obsolete location settings are discarded on load. In ordinary local mode, downloaded icons are stored as inline PNG data in localStorage. In encrypted mode, icons are deduplicated within the encrypted profile and stored only inside its ciphertext. The plaintext bookmark HTML export control has been removed; encrypted profile export remains available. If storage quota is exceeded, the existing storage warning appears and persistence may fail; the page remains usable with in-memory icons until closed.

## Encrypted personal profile (optional)

Use a dedicated HTTPS origin, such as `https://marhabaa.pellegr.in/`, with GitHub Pages serving the repository. Ordinary users can use Marhabaa without provisioning a key. Encrypted mode requires HTTPS (or localhost for testing), Web Crypto, and IndexedDB.

### First browser: create and publish
1. Open the hosted homepage, then Settings > Personal profile > **Create encrypted profile**. This encrypts the current favorites and preferences locally. For maximum privacy, create the encrypted profile before importing sensitive bookmarks.
2. Save the one-time provisioning link in your password manager. It contains a randomly generated 256-bit secret in the URL fragment. The key is imported into Web Crypto as non-extractable and stored in IndexedDB. The UI cannot recover the original link later. Clear the displayed link after saving it.
3. Add or import bookmarks. In encrypted mode, automatic remote favicon downloads are disabled so that sensitive hostnames are not disclosed. Embedded icons are retained. Use **Download missing favicons** only if you consent to sending missing hostnames to Icon Horse.
4. In Settings > Personal profile, enter your preferred name and select **Save name** (optional). A personalized greeting appears only after successful profile unlock. Clear the field and save to return to the generic greeting. Choose **Export encrypted profile**. Commit only the resulting `personal.enc` file as `profiles/personal.enc` on your Pages publishing branch. Never commit the provisioning link, the key, plaintext bookmark exports, or any unencrypted personal configuration.
5. Once Pages serves the file, select **Check published profile** to confirm the published version.

### Additional browsers
Open the saved full provisioning link once on each browser. Marhabaa removes the fragment from the visible address before fetching the encrypted file, then authenticates and decrypts it locally. It saves the key and ciphertext in IndexedDB only after successful authentication. A wrong key, damaged payload, or failed request does not replace the existing vault.

After successful provisioning, use the normal homepage URL (without the fragment). The remote file is public ciphertext, and does not need a secret directory name. Each browser must be provisioned separately; storage is origin- and browser-specific.

### Updating and synchronization
Edit on one browser, export a new encrypted file, and replace `profiles/personal.enc` in GitHub. Other provisioned browsers can select **Check published profile**, or allow a background check approximately once per 15 minutes across tabs in that browser. The cached profile renders first; the network is not on the rendering critical path. No GitHub credentials are stored and publishing is manual.

A browser with unpublished local changes will not silently overwrite them with a different remote file. Export your changes or explicitly choose **Replace with published profile** to discard them. There is no automatic multi-device merge; use one editing browser where possible. Local vault writes use compare-and-swap revisions to detect stale tabs. If a save fails, export an encrypted recovery file before reloading.

**Forget profile on this browser** deletes the local key and encrypted snapshot, leaving a marker that prevents plaintext fallback. Search remains usable with a temporary provider selection. The landing page returns to a generic greeting and keeps ordinary locked-state notices inside Settings, rather than beside the cog. The Settings cog opens a recovery view: paste the saved provisioning link or raw key to restore from the published file, or explicitly choose **Start fresh in local mode** to begin with an empty, unencrypted homepage. The latter is allowed only if the vault is empty; it does not remove an existing saved encrypted profile. You can also revisit the original provisioning URL, including by changing the fragment on the already-open page. Forgetting does not revoke the key on other devices or delete published files. If the key is lost, the profile cannot be recovered from ciphertext alone. To rotate a compromised key, create a fresh vault in a separate browser profile, re-import a trusted local backup, and publish a newly encrypted file. Old Git history encrypted with the compromised key remains readable to anyone holding it.

### Security and limits
- Versioned AES-256-GCM envelope, 96-bit random IV per encryption, 128-bit authentication tag, fixed version-specific associated data, and Web Crypto CSPRNG. The payload includes all bookmark names, URLs, icons, preferences, and the optional greeting name. Older profiles without the name remain compatible. Identical icon data is deduplicated inside the ciphertext, not indexed publicly by hostname.
- The public file exposes its size and update timing. A URL fragment is not sent in the HTTP request, but may be retained by browser history, synchronization, extensions, or screenshots. Do not share it or put it into permanent homepage settings.
- A non-extractable key does not prevent malicious JavaScript on the same origin from using it. Trust the deployed code, GitHub account, Pages configuration, and browser/device. This is protection against disclosure of the published data, not an identity-authentication system or defense against a compromised browser/server. No external audit has been performed.
- Old plaintext localStorage is removed after successful provisioning where possible; this is not guaranteed secure erasure. Local mode intentionally remains unencrypted. Browser storage can be cleared or evicted; keep a safe encrypted backup and the provisioning link.
- The fixed profile path supports one personal profile per deployed homepage; forks can publish their own. Payload limit: 16 MiB before encryption. Browser storage limits and private-mode behavior vary. A service worker/offline hosted shell and a separate binary favicon store are not included.

## Manual acceptance checks
- Open the page at desktop and mobile widths; verify keyboard access and readable contrast.
- Verify a saved name appears immediately and after reloading or provisioning from a newly exported profile; verify the generic greeting after forgetting, in local mode, and with older profiles. Confirm no routine missing-key message appears beside the Settings cog.
- Verify greetings and continuous palette interpolation across the clock anchors and midnight; confirm that the page remains usable with networking disabled.
- Verify slow background motion, reduced-motion behavior, and hidden-tab pausing.
- Verify the bottom-right cog stays accessible when Settings is open, has a darker selected appearance, and closes Settings when clicked again. Verify the removed buttons and animation section do not appear.
- Inspect the network panel: ordinary local mode should make no automatic requests. Provisioned mode should render cached data before the throttled same-origin profile check. Add/import missing icons in ordinary mode and verify hostname-only requests to Icon Horse; in encrypted mode verify no request until explicit consent.
- Reload with networking disabled to verify cached icons persist; try an unavailable icon, manually retry, and verify the generated letter fallback. Verify a same-host favorite reuses the saved icon and a changed hostname does not retain the old icon.
- Select each search provider and submit a query containing spaces, Unicode, and reserved characters. For ChatGPT and Claude, verify the intended prompt arrives intact, the labels adapt to the selected provider, and the choice persists on reload. Confirm there are no provider requests until submitting.
- Add, edit, remove, and import bookmarks; verify alphabetical sorting, duplicate handling, invalid URL rejection, embedded PNG icons, letter fallbacks, and persistence after reload.
- Repeat in Safari, Chrome, Edge, and Firefox using both local files and a static HTTP(S) origin where supported.

- On localhost or HTTPS, create a vault with fictional bookmarks and an embedded icon, export ciphertext, and verify no plaintext bookmark names or URLs appear in the file or localStorage. Publish the file at the fixed path, provision a second browser, confirm the fragment disappears, reload offline with the cached shell available, and verify icons/preferences survive.
- Reject wrong keys, malformed ciphertext, modified tags, oversized payloads, and missing files without replacing the previous vault. Verify manual and throttled synchronization, dirty-state conflict handling, explicit replacement, and stale-tab save rejection.
- Verify forgetting the profile removes key/ciphertext, clears the display, and leaves search and recovery usable. Restore via a pasted provisioning link or raw key, test a same-page fragment change, reject an incorrect key, and verify a failed restore never deletes an existing vault. Verify the explicit fresh-local action restores editing and profile creation only when the vault is empty. Check private mode, storage failures, and lost keys.
- Verify no actual personal bookmarks, favicons, or provisioning links are committed.

Browser checks are pending execution. Run the dependency-free developer crypto/syntax tests with `node --test tests/*.test.cjs` (Node.js 20+).
