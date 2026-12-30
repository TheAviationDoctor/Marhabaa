# Marhabaa

A lightweight, customizable, privacy-first start page that remembers and displays your favorite bookmarks across browsers and computers using an encrypted container file readable only by you.

The whole setup consists of (i) a self-contained HTML/JS/CSS file and (ii) a companion container file encrypted in-browser with your own key, so no build, package manager, or backend is required.

No analytics, crypto mining, online fonts, or telemetry of any sort. I recommend you audit the files with your LLM of choice.

## Getting started

### Option 1: Single browser / single computer setup

To use the start page for one browser on a single computer, then you just need two quick steps:
1. Download the repo to your computer.
2. Point your browser's start page to the `index.html` file inside it.

### Option 2: Multi browser or multi-computer setup

To sync the start page across multiple browsers and/or computers, then you should:
1. Fork this repo.
2. Publish the fork as-is using Github Pages (go to GitHub's `Settings` and then `Pages` — it's free).
3. Note the URL that GitHub assigned to it (or use your own custom domain).
4. Point your browser's start page to that URL.

You *could* skip steps 1–3 and point your browser to my own published endpoint (https://marhabaa.pellegr.in) but I cannot guarantee the longevity of that custom subdomain.

Once you're done with either option 1 or 2:
1. Load the start page in your browser.
2. Use the plus icon in the bookmark vault to create categories, add bookmarks, or import an HTML bookmark file.
3. For encrypted storage, use the vault lock to create a key before adding sensitive links, or click the yellow download icon after making changes. Encryption requires HTTPS or localhost; opening the HTML directly as a local file supports ordinary unencrypted mode only.
4. Save the generated provisioning link securely, then download `personal.enc`.

If you used option 2, you should also push the changes so that the encrypted container goes inside your forked repo and gets published at the GitHub Pages URL.

## Features

### Encrypted bookmarks
The `index.htm` page displays the bookmarks of your choice as text links grouped into customizable categories. You only need to set up the bookmarks once, either by adding them manually, or by importing an HTML export of your browser's bookmarks. After that, the bookmarks are stored (locally or in your forked repo, depending on the option you chose) as a `profiles/personal.enc` AES-256 file. That file requires your own personal key to decrypt. That key is what gets passed in the URL after the `#`, which means the decryption is processed locally within your browser and the key never travels over the internet.

Each category can have a name, one of eight [Flexoki](https://stephango.com/flexoki) accent colors, and one of 22 bundled [Lucide](https://lucide.dev) icons. Choose both directly from visual icon and color grids, with a live category preview and keyboard-accessible radio controls. Creation, editing, and import open in a centered modal window rather than extending the bookmark list. Routine bookmark and category changes update the vault silently; validation errors, import results, and export notices remain available. No icon service, CDN, or website requests are made for bookmarks. Links sort alphabetically inside categories; categories can be reordered using up/down controls. Edit a link to change its category, or drag it between visible groups. Empty groups remain visible as drop targets. Use the category ellipsis and bookmark pencil controls to edit items, including from the keyboard or on touch devices. The grid adapts to three, two, or one column depending on viewport width. Deleting a category moves its links into the permanent fallback Favorites category, which can itself be renamed or restyled.

HTML bookmark imports preserve folder paths as categories (nested folders use `Parent / Child` names); root links go to Favorites. Duplicate URLs retain the first existing entry. Embedded images are ignored. Icon and palette license notices are included in the standalone HTML.

The bookmark panel matches the search bar in width, background, border, and corner radius. Its header displays **Local encrypted bookmark vault** with a closed lock after successful decryption, or **Local bookmark vault** with an open lock in ordinary local mode. The panel stays hidden while the profile is loading. After forgetting a key, only the locked vault header remains, with the lock button available for recovery. Encrypted bookmarks are rendered from the locally cached encrypted snapshot in IndexedDB, not by fetching the published `personal.enc` on every page load.

### Locally-generated background
Unlike other extensions that pull images from the internet, this page displays a peaceful, ambient background that is 100% procedurally generated using Canvas 2D, with a static CSS fallback. Its colors gradually follow the local system clock through dawn, day, dusk, and night, with slow animation that respects the system reduced-motion preference and stops when the page is not visible.

### Time-aware greeting
A generic greeting follows the local time of day. No personal greeting name is requested, displayed, or included in new profile exports.

### Search box
Start your day on the web from a choice of search engines (by default: DuckDuckGo), AI assistants, or reference websites.

## Motivation
I was looking to replace the [Bonjourr extension](https://github.com/victrme/Bonjourr) for Safari following news of its [deprecation](https://ko-fi.com/post/On-why-we-wont-be-renewing-our-Apple-Developer-ac-W7W31WQTJ5). I decided to create this small independent project named after the Arabic greeting *marhaba*, with a doubled final ‘a’ as a nod to its inspiration. Marhabaa is not affiliated with Bonjourr.

## Usage

### Encrypted personal profile (optional)

Use a dedicated HTTPS origin (in my case, `https://marhabaa.pellegr.in/`), with GitHub Pages serving the repository. Ordinary users can use Marhabaa without provisioning a key.

#### First browser: create and publish
1. Open the hosted homepage, then click the vault lock and **Create encrypted profile**. This encrypts the current favorites and preferences locally. For maximum privacy, create the encrypted profile before importing sensitive bookmarks. Alternatively, edit a local vault and click the yellow download icon: the first export offers to generate a secure random key.

2. Save the one-time provisioning link in your password manager. It contains a randomly generated 256-bit secret in the URL fragment. The UI cannot recover the original link later. Clear the displayed link after saving it.

3. Add or import bookmarks using the plus menu; edit categories and bookmarks with their contextual controls. No favicon downloads or third-party requests are performed.

4. Click the yellow download icon to export after a change, or use **Export encrypted profile** in the lock panel for a manual backup. The indicator disappears after a download is requested and its fingerprint is saved, then reappears after the next change. A download is not a publication; the browser cannot verify that the user accepted the download or uploaded the file. Commit only the resulting `personal.enc` file as `profiles/personal.enc` on your Pages publishing branch. Never commit the provisioning link, the key, plaintext bookmark exports, or any unencrypted personal configuration.

5. Once Pages serves the file, select `Check published profile` to confirm the published version.

#### Additional browsers
Open the saved full provisioning link once on each browser. Marhabaa removes the fragment from the visible address before fetching the encrypted file, then authenticates and decrypts it locally. It saves the key and ciphertext in IndexedDB only after successful authentication. A wrong key, damaged payload, or failed request does not replace the existing vault.

After successful provisioning, use the normal homepage URL (without the fragment). The remote file is public ciphertext, and does not need a secret directory name. Each browser must be provisioned separately; storage is origin- and browser-specific.

#### Updating and synchronization
Edit on one browser, export a new encrypted file, and replace `profiles/personal.enc` in GitHub. Other provisioned browsers can select **Check published profile**, or allow a background check approximately once per 15 minutes across tabs in that browser. The cached profile renders first; the network is not on the rendering critical path. No GitHub credentials are stored and publishing is manual.

A browser with unpublished local changes will not silently overwrite them with a different remote file. Export your changes or explicitly choose **Replace with published profile** to discard them. There is no automatic multi-device merge; use one editing browser where possible. Local vault writes use compare-and-swap revisions to detect stale tabs. If a save fails, export an encrypted recovery file before reloading.

**Forget profile on this browser** deletes the local key and encrypted snapshot, leaving a marker that prevents plaintext fallback. Search remains usable with a temporary provider selection. The locked vault header remains on the landing page without any bookmark contents or editing controls. Clicking the lock opens recovery: paste the saved provisioning link or raw key to restore from the published file, or explicitly choose **Start fresh in local mode** to begin with an empty, unencrypted homepage. The latter is allowed only if the vault is empty; it does not remove an existing saved encrypted profile. You can also revisit the original provisioning URL, including by changing the fragment on the already-open page. Forgetting does not revoke the key on other devices or delete published files. If the key is lost, the profile cannot be recovered from ciphertext alone. To rotate a compromised key, create a fresh vault in a separate browser profile, re-import a trusted local backup, and publish a newly encrypted file. Old Git history encrypted with the compromised key remains readable to anyone holding it.

#### Security and limits
- Versioned AES-256-GCM envelope, 96-bit random IV per encryption, 128-bit authentication tag, fixed version-specific associated data, and Web Crypto CSPRNG. The payload includes all bookmark names, URLs, category assignments, category names, colors, icon identifiers, and preferences. No personal greeting name or per-bookmark image data is stored in new exports.
- The public file exposes its size and update timing. A URL fragment is not sent in the HTTP request, but may be retained by browser history, synchronization, extensions, or screenshots. Do not share it or put it into permanent homepage settings.
- A non-extractable key does not prevent malicious JavaScript on the same origin from using it. Trust the deployed code, GitHub account, Pages configuration, and browser/device. This is protection against disclosure of the published data, not an identity-authentication system or defense against a compromised browser/server. No external audit has been performed.
- Old plaintext localStorage is removed after successful provisioning where possible; this is not guaranteed secure erasure. Local mode intentionally remains unencrypted. Browser storage can be cleared or evicted; keep a safe encrypted backup and the provisioning link.
- The fixed profile path supports one personal profile per deployed homepage; forks can publish their own. Payload limit: 16 MiB before encryption. Browser storage limits and private-mode behavior vary. A service worker/offline hosted shell is not included.

#### Migration from older profiles
The encryption envelope and key are unchanged. The new reader accepts schema 1 (flat bookmarks with favicons) and schema 2 (categorized text links). Existing bookmarks appear under Favorites, with names and URLs preserved. Legacy icon data and personal greeting names are discarded during decoding; existing encrypted snapshots are rewritten without these fields on the next edit or explicit encrypted export. An older plaintext local settings record is likewise rewritten without the name on the next edit or removed on encryption. Export and publish the new `personal.enc` after upgrading all browsers. Old app versions cannot read schema 2; avoid editing the same profile from old deployments. Previously published Git history still contains the old encrypted payload. No automatic startup rewrite or rekey is performed.

#### Developer checks
Run `node --test tests/*.test.cjs` on Node 20+. Browser checks: verify plus/lock menus, first-export key creation and cancellation, local/dirty/exported indicator states, no name field in new payloads, import of real Safari/Chrome/Firefox bookmark exports, category creation/edit/reorder/delete, dragging between groups, keyboard editing, narrow viewport layout, migration and export with the existing key, and zero bookmark-related network requests. Native browser integration checks are pending.
