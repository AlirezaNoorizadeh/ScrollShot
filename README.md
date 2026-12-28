<p align="center">
  <img src="assets/logo.png" alt="ScrollShot logo" width="132" height="132">
</p>

<h1 align="center">📸 ScrollShot</h1>

> **A lightweight Chrome extension that captures any scrollable element — or a whole page — into one long screenshot.**

<p align="center">
  <img src="https://img.shields.io/badge/PRs-Welcome-brightgreen.svg" alt="PRs Welcome">
  <img src="https://img.shields.io/badge/Platform-Chromium%20%7C%20Edge-4285F4?logo=googlechrome&logoColor=white" alt="Platform Support">
  <img src="https://img.shields.io/badge/Manifest-V3-orange" alt="Manifest V3">
  <img src="https://img.shields.io/badge/JavaScript-Vanilla-F7DF1E?logo=javascript&logoColor=black" alt="Vanilla JS">
  <a href="./LICENSE">
    <img src="https://img.shields.io/badge/License-MIT-green.svg" alt="License">
  </a>
  <a href="https://github.com/AlirezaNoorizadeh/ScrollShot/releases/latest">
    <img src="https://img.shields.io/badge/Download-Latest%20Release-2ea44f?logo=github&logoColor=white" alt="Download the latest release">
  </a>
</p>

---

ScrollShot captures scrollable boxes and whole webpages as one long PNG. Hover over a scrollable box to select it; when the page itself is what scrolls and no inner scrollable box is under the pointer, the whole viewport turns green instead — click once to capture the full page from top to bottom. Built for long lists, feeds, chat windows, code blocks, tables, and document-level pages such as GitHub repositories.

---

## 🚀 Getting Started

### Option 1: Install a release build (recommended)

No Git, Node.js, Python, or build step is needed. Download the packaged extension ZIP from GitHub Releases and load it in your browser:

1. Open the [Releases](https://github.com/AlirezaNoorizadeh/ScrollShot/releases) page and choose the latest release.
2. In the **Assets** section, download the file named `ScrollShot-v<version>.zip` (for example, `ScrollShot-v1.0.0.zip`). Use this asset, not the automatically generated "Source code" archives.
3. Extract the ZIP. It contains a single `ScrollShot-v<version>` folder, which directly contains `manifest.json`.
4. Open `chrome://extensions` (or `edge://extensions`) and enable **Developer mode**.
5. Click **Load unpacked** and select the extracted `ScrollShot-v<version>` folder — the one that contains `manifest.json`.
6. Pin ScrollShot from the Extensions menu (puzzle-piece icon) and click its toolbar icon on any page to start selecting a scrollable area.

> [!IMPORTANT]
> **Chrome runs ScrollShot from the folder you select, not from the ZIP.** Extract the archive first, keep the folder in a permanent location, and don't move or delete it after installing. The ZIP cannot be loaded on its own.

> [!NOTE]
> Release builds are unpacked extensions, so Chrome does not update them automatically. To update, download the newer release ZIP and extract it. Then either replace the files in the existing folder and click **Reload** on `chrome://extensions`, or remove the old ScrollShot entry and load the newly extracted folder. ScrollShot is not on the Chrome Web Store yet.

### Option 2: Run from source (for development)

```bash
git clone https://github.com/AlirezaNoorizadeh/ScrollShot.git
```

There is nothing to compile or install. Open `chrome://extensions` (or `edge://extensions`), enable **Developer mode**, click **Load unpacked**, and select the cloned `ScrollShot` folder. Then pin the extension and click its toolbar icon on any page.

### Project Structure

```
manifest.json                  # Manifest V3 configuration, including icon mappings
background.js                  # Service worker: captures viewports, coordinates stitching, downloads the PNG
content.js                     # Injected selector: hover highlighting and scrollable-area picking
offscreen.html                 # Offscreen document host for canvas stitching
offscreen.js                   # Stitches captured viewport frames into one long PNG
icons/                         # Generated extension and toolbar icons (16, 24, 32, 48, 128 px)
assets/logo.png                # Master logo (834 × 834 px, transparent PNG); source for every icon
scripts/build-icons.py         # Regenerates icons/ from the master logo
scripts/package.py             # Builds the release ZIP from the runtime files
.github/workflows/release.yml  # Publishes a GitHub Release from a version tag
dist/                          # Generated locally by scripts/package.py (git-ignored)
```

---

## 📦 Releases

Pushing a version tag such as `v1.0.0` publishes a GitHub Release on the [Releases](https://github.com/AlirezaNoorizadeh/ScrollShot/releases) page. Each release contains:

- **`ScrollShot-v<version>.zip`** — the ready-to-load extension package: `manifest.json`, the runtime scripts, the generated icons, and `LICENSE`.
- Generated release notes and GitHub's automatic source-code archives.

The release ZIP intentionally excludes development-only files (`scripts/`, `assets/logo.png`, this README, and the workflow), so it stays small and contains everything Chrome needs. Installation instructions are in [Option 1](#option-1-install-a-release-build-recommended) above.

### Publishing a release (maintainers)

Releases are automated by [`.github/workflows/release.yml`](.github/workflows/release.yml). To publish one:

1. Update `"version"` in [`manifest.json`](manifest.json) using Chrome's numeric version format (for example `1.0.1` or `1.1.0`).
2. Commit the change and push it to `main`.
3. Create and push a matching tag:

   ```bash
   git tag v1.0.0   # the version in manifest.json, prefixed with "v"
   git push origin v1.0.0
   ```

The workflow checks that the tag matches the manifest version, runs [`scripts/package.py`](scripts/package.py) to build `dist/ScrollShot-v<version>.zip` (runtime files, icons and `LICENSE` only), and publishes it to GitHub Releases with generated release notes.

To build and inspect the same archive locally:

```bash
python scripts/package.py
```

---

## 🌟 Core Features

### Pick What to Capture

* 🟢 **Scrollable boxes** — hovering inside a scrollable container outlines it in green and labels it "Scrollable area — click to capture"
* 🖥️ **Full page** — anywhere else on a page that can scroll, the whole viewport turns green and the tip reads "Full page — click to capture the whole page"
* ⌨️ **Cancel Selection** — press `Esc` or click the toolbar icon again before capturing to close the selector

### Whole-page screenshots

Most sites — including GitHub repository pages — scroll the document itself rather than a box inside it. ScrollShot detects this automatically: when the pointer is not inside an inner scrollable box and the page can scroll, the entire viewport turns green with the **Full page** label. One click scrolls the document from top to bottom and saves a single PNG. There is no mode switch or setting to enable.

If an inner scrollable box is under the pointer, that box takes priority. Move the pointer outside it to get the full-page option.

### Long Screenshot Capture

* 📜 **Full Scroll Capture** — scrolls the selected element step by step and captures every viewport segment down to the bottom
* 🧩 **Overlap-Aware Stitching** — consecutive frames are aligned using the overlap between scroll positions, avoiding duplicated slices; full-page captures also drop the top strip of each later frame so typical sticky top navigation (such as GitHub's README bar) is not repeated
* 💾 **Single PNG Download** — opens a save dialog for one long image named after the site and timestamp
* ♻️ **State Restore** — restores the element's original scroll position and the page scroll after capture

> [!NOTE]
> Element captures start at the container's current scroll position and continue to the bottom. Scroll the container to the top first if you need the full content. The original scroll position is restored after capture.

---

## 🛠️ Technical Implementation

### Architecture

* **Manifest V3** service worker background script (no persistent background page)
* **Offscreen Document** — canvas stitching runs in an offscreen document, as required by Manifest V3
* **Automatic full-page fallback** — inner scrollable containers are detected first; when none is under the pointer, the document's scrolling element is captured instead, with no extra permissions or settings
* **Zero build step for development** — plain HTML/CSS/JS, nothing to compile or bundle; the release workflow only packages those same files
* **Zero external requests** — no analytics, no telemetry, no network calls of any kind

### Permissions Used

| Permission | Why it's needed |
|---|---|
| `activeTab` | Access the currently active tab when you click the extension icon |
| `scripting` | Inject the selection overlay and drive scrolling of the selected element |
| `downloads` | Save the stitched PNG to your downloads folder |
| `offscreen` | Create an offscreen document to stitch viewport frames into one image |

### Logo & Icons

The artwork in [`assets/logo.png`](assets/logo.png) is the master logo (834 × 834 px, transparent PNG). Every icon shipped with the extension is generated from it with [`scripts/build-icons.py`](scripts/build-icons.py):

| Use | Manifest key | Sizes |
|---|---|---|
| Extension pages, profile and store icon | `icons` | 16, 32, 48, 128 px |
| Browser toolbar | `action.default_icon` | 16, 24, 32, 48 px |
| Master artwork for docs and promotional material | — | 834 × 834 px, transparent PNG |

The generator trims the transparent margin, cleans faint alpha noise, normalises the alpha channel, and centres non-square artwork on a square transparent canvas before exporting square PNGs. After replacing the master logo, regenerate the icons and commit the result:

```bash
python -m pip install Pillow
python scripts/build-icons.py
```

The master logo is deliberately excluded from the release ZIP; only the generated `icons/` files are needed at runtime.

---

## 🎮 How to Use

### 1. Start Selection

1. Open any web page with a scrollable area — a list, feed, chat, table, code block, or a page such as a GitHub repository
2. Click the ScrollShot icon in the toolbar

### 2. Pick What to Capture

3. Hover over the page:
   - **A scrollable box** — inside a list, feed, sidebar, or code block, the container is outlined in green and labeled "Scrollable area". Click to capture that container.
   - **The full page** — anywhere else on a page that itself scrolls, the whole viewport is outlined in green and labeled "Full page". Click to capture the entire document from top to bottom.
4. If neither the hovered element nor the page can scroll, the tip says "Nothing to scroll here" and clicking does nothing
5. Wait while ScrollShot scrolls and captures every segment

### 3. Save

6. Choose where to save the PNG in the save dialog; the suggested name is `screenshot-<host>-<timestamp>.png`
7. Press `Esc` or click the ScrollShot icon again at any time before capturing to cancel the selection

---

## 🚦 Requirements

* Any Chromium-based browser with Manifest V3 support (Chrome, Edge, Brave, Opera, Vivaldi)
* Developer mode enabled for unpacked installation, until a Chrome Web Store listing exists
* No Node.js, Python, or other build tools are required to install a release build

---

## 🔧 Troubleshooting

### Common Issues

1. **"Nothing to scroll here"** — neither the hovered element nor the page can scroll; open a taller page or hover over a container with scrollable content
2. **The page has a scrollbar, but I only get a green box inside it** — the pointer is inside an inner scrollable container, which takes priority over full-page capture. Move the pointer outside that box and the whole viewport turns green with the "Full page" label. Pages like GitHub repositories have no inner scrollable container, so full page is offered anywhere on them
3. **The page itself doesn't scroll, only a box inside it does** — hover inside that box and click to capture its full content
4. **Capture fails on very tall pages** — Chrome has memory and canvas-size limits; try a smaller scrollable area
5. **Repeated or missing content** — lazy-loaded content, animations, or floating widgets near the bottom can affect capture on some sites. Full-page capture handles sticky headers at the top, but lazy content that loads while scrolling can still change the page height
6. **Chrome internal pages can't be captured** — `chrome://` pages and the Chrome Web Store are not supported
7. **Screenshot failed / reload needed** — reload the page and try again if the content script loses its connection
8. **"Manifest file is missing or unreadable"** — you selected the ZIP itself or a folder that doesn't contain `manifest.json`. Extract the ZIP first, then select the extracted `ScrollShot-v<version>` folder
9. **The extension stopped working after moving or deleting its folder** — Chrome loads an unpacked extension from the selected folder. Extract it again to a permanent location and use **Load unpacked**

---

## 📜 License [![MIT License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

This project is licensed under the MIT License.

---

> A small, focused extension that does one thing — capture a scrollable box into one long screenshot — and does it anywhere.
