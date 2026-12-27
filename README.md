# Marhabaa
A lightweight, customizable, cross-browser, privacy-first start page that remembers your bookmarks.

## Getting started
Two options: use it locally on your computer, or remotely (in the cloud) from any computer. It's a self-contained HTML/JS/CSS file, so no build, package manager, or backend is required.

### Locally
Download `index.html` and open it in a modern browser.

### Remotely
Fork this repo, publish it (GitHub `Settings > Pages`), and point your browser's start page to the assigned GitHub Pages URL.

## Features
- Displays a peaceful, procedurally generated ambient background. Its colors gradually follow the local system clock through dawn, day, dusk, and night, with slow animation that respects the system reduced-motion preference and stops when the page is not visible.
- Greets the user based on time of day (Good morning, Good afternoon, Good evening), with an optional name displayed only when the encrypted personal profile is unlocked.
- Search the web from a choice of search engines (by default: DuckDuckGo), AI assistants, or reference websites.
- Displays the user's favorite bookmarks alphabetically in rows, with locally cached favicons, downloaded when adding or importing favorites where needed, and generated letter fallbacks.

- Ordinary local mode stores preferences and favorites in localStorage. Optional encrypted profile mode stores a non-extractable Web Crypto key and an authenticated encrypted snapshot in IndexedDB. No account or backend is required.

## Motivation
I was looking to replace the [Bonjourr extension](https://github.com/victrme/Bonjourr) for Safari following news of its [deprecation](https://ko-fi.com/post/On-why-we-wont-be-renewing-our-Apple-Developer-ac-W7W31WQTJ5). I decided to create Marhabaa, an independent project named after the Arabic greeting *marhaba*, with a doubled final ‘a’ as a nod to its inspiration. Marhabaa is not affiliated with Bonjourr.

## Usage

### Encrypted personal profile (optional)

Use a dedicated HTTPS origin, such as `https://marhabaa.pellegr.in/`, with GitHub Pages serving the repository. Ordinary users can use Marhabaa without provisioning a key. Encrypted mode requires HTTPS (or localhost for testing), Web Crypto, and IndexedDB.

#### First browser: create and publish
1. Open the hosted homepage, then Settings > Personal profile > **Create encrypted profile**. This encrypts the current favorites and preferences locally. For maximum privacy, create the encrypted profile before importing sensitive bookmarks.
2. Save the one-time provisioning link in your password manager. It contains a randomly generated 256-bit secret in the URL fragment. The key is imported into Web Crypto as non-extractable and stored in IndexedDB. The UI cannot recover the original link later. Clear the displayed link after saving it.
3. Add or import bookmarks. In encrypted mode, automatic remote favicon downloads are disabled so that sensitive hostnames are not disclosed. Embedded icons are retained. Use **Download missing favicons** only if you consent to sending missing hostnames to Icon Horse.
4. In Settings > Personal profile, enter your preferred name and select **Save name** (optional). A personalized greeting appears only after successful profile unlock. Clear the field and save to return to the generic greeting. Choose **Export encrypted profile**. Commit only the resulting `personal.enc` file as `profiles/personal.enc` on your Pages publishing branch. Never commit the provisioning link, the key, plaintext bookmark exports, or any unencrypted personal configuration.
5. Once Pages serves the file, select **Check published profile** to confirm the published version.

#### Additional browsers
Open the saved full provisioning link once on each browser. Marhabaa removes the fragment from the visible address before fetching the encrypted file, then authenticates and decrypts it locally. It saves the key and ciphertext in IndexedDB only after successful authentication. A wrong key, damaged payload, or failed request does not replace the existing vault.

After successful provisioning, use the normal homepage URL (without the fragment). The remote file is public ciphertext, and does not need a secret directory name. Each browser must be provisioned separately; storage is origin- and browser-specific.

#### Updating and synchronization
Edit on one browser, export a new encrypted file, and replace `profiles/personal.enc` in GitHub. Other provisioned browsers can select **Check published profile**, or allow a background check approximately once per 15 minutes across tabs in that browser. The cached profile renders first; the network is not on the rendering critical path. No GitHub credentials are stored and publishing is manual.

A browser with unpublished local changes will not silently overwrite them with a different remote file. Export your changes or explicitly choose **Replace with published profile** to discard them. There is no automatic multi-device merge; use one editing browser where possible. Local vault writes use compare-and-swap revisions to detect stale tabs. If a save fails, export an encrypted recovery file before reloading.

**Forget profile on this browser** deletes the local key and encrypted snapshot, leaving a marker that prevents plaintext fallback. Search remains usable with a temporary provider selection. The landing page returns to a generic greeting and keeps ordinary locked-state notices inside Settings, rather than beside the cog. The Settings cog opens a recovery view: paste the saved provisioning link or raw key to restore from the published file, or explicitly choose **Start fresh in local mode** to begin with an empty, unencrypted homepage. The latter is allowed only if the vault is empty; it does not remove an existing saved encrypted profile. You can also revisit the original provisioning URL, including by changing the fragment on the already-open page. Forgetting does not revoke the key on other devices or delete published files. If the key is lost, the profile cannot be recovered from ciphertext alone. To rotate a compromised key, create a fresh vault in a separate browser profile, re-import a trusted local backup, and publish a newly encrypted file. Old Git history encrypted with the compromised key remains readable to anyone holding it.

#### Security and limits
- Versioned AES-256-GCM envelope, 96-bit random IV per encryption, 128-bit authentication tag, fixed version-specific associated data, and Web Crypto CSPRNG. The payload includes all bookmark names, URLs, icons, preferences, and the optional greeting name. Older profiles without the name remain compatible. Identical icon data is deduplicated inside the ciphertext, not indexed publicly by hostname.
- The public file exposes its size and update timing. A URL fragment is not sent in the HTTP request, but may be retained by browser history, synchronization, extensions, or screenshots. Do not share it or put it into permanent homepage settings.
- A non-extractable key does not prevent malicious JavaScript on the same origin from using it. Trust the deployed code, GitHub account, Pages configuration, and browser/device. This is protection against disclosure of the published data, not an identity-authentication system or defense against a compromised browser/server. No external audit has been performed.
- Old plaintext localStorage is removed after successful provisioning where possible; this is not guaranteed secure erasure. Local mode intentionally remains unencrypted. Browser storage can be cleared or evicted; keep a safe encrypted backup and the provisioning link.
- The fixed profile path supports one personal profile per deployed homepage; forks can publish their own. Payload limit: 16 MiB before encryption. Browser storage limits and private-mode behavior vary. A service worker/offline hosted shell and a separate binary favicon store are not included.