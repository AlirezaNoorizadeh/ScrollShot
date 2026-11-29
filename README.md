# 📸 ScrollShot

> **A lightweight Chrome extension that captures any scrollable element into one long screenshot.**

<p align="center">
  <img src="https://img.shields.io/badge/PRs-Welcome-brightgreen.svg" alt="PRs Welcome">
  <img src="https://img.shields.io/badge/Platform-Chromium%20%7C%20Edge-4285F4?logo=googlechrome&logoColor=white" alt="Platform Support">
  <img src="https://img.shields.io/badge/Manifest-V3-orange" alt="Manifest V3">
  <img src="https://img.shields.io/badge/JavaScript-Vanilla-F7DF1E?logo=javascript&logoColor=black" alt="Vanilla JS">
  <a href="./LICENSE">
    <img src="https://img.shields.io/badge/License-MIT-green.svg" alt="License">
  </a>
</p>

---

ScrollShot lets you hover over any scrollable area on a page, click it, and get the entire scrollable content stitched into a single long PNG — no matter how tall it is. Built for capturing long lists, feeds, chat windows, code blocks, and tables that don't fit on one screen.

---

## 🚀 Getting Started

### Project Structure

```
manifest.json     # Extension configuration (Manifest V3)
background.js     # Service worker — captures viewports, stitches frames, downloads the PNG
content.js        # Injected into the page — hover highlighting and scrollable-area selection
offscreen.html    # Offscreen document host for canvas stitching
offscreen.js      # Stitches captured viewport frames into one long PNG
```

## Installation

This extension isn't published on a store yet — you load it directly from source.

#### Load Unpacked (Chrome, Edge, Brave, or any Chromium browser)

```bash
git clone https://github.com/AlirezaNoorizadeh/ScrollShot.git
```

1. Open `chrome://extensions` (or `edge://extensions` on Edge)
2. Enable **Developer mode** (top-right toggle)
3. Click **Load unpacked** and select the cloned `ScrollShot` folder
4. Click the extension icon on any page to start selecting a scrollable area

> **Note:** The extension only runs when you click its icon, and it needs the `activeTab`, `scripting`, `downloads`, and `offscreen` permissions to capture, stitch, and save screenshots.

---

## 🌟 Core Features

### Hover-to-Select

* 🎯 **Hover Highlighting** — move the cursor over the page; the hovered element is outlined in orange
* 🟢 **Scrollable Detection** — scrollable ancestors are outlined in green and labeled "Scrollable area — click to capture"
* ⌨️ **Cancel Anytime** — press `Esc` to cancel selection at any point

### Long Screenshot Capture

* 📜 **Full Scroll Capture** — scrolls the selected element step by step and captures every viewport
* 🧩 **Smart Stitching** — overlaps frames correctly so content is never duplicated or skipped
* 💾 **Single PNG Download** — saves one long image named after the site and timestamp
* ♻️ **State Restore** — restores the original scroll position and page scroll after capture

---

## 🛠️ Technical Implementation

### Architecture

* **Manifest V3** service worker background script (no persistent background page)
* **Offscreen Document** — canvas stitching runs in an offscreen document, as required by Manifest V3
* **Zero build step** — plain HTML/CSS/JS, nothing to compile or bundle
* **Zero external requests** — no analytics, no telemetry, no network calls of any kind

### Permissions Used

| Permission | Why it's needed |
|---|---|
| `activeTab` | Access the currently active tab when you click the extension icon |
| `scripting` | Inject the selection overlay and drive scrolling of the selected element |
| `downloads` | Save the stitched PNG to your downloads folder |
| `offscreen` | Create an offscreen document to stitch viewport frames into one image |

---

## 🎮 How to Use

### 1. Start Selection

1. Open any web page with a scrollable area (a list, feed, chat, table, or code block)
2. Click the ScrollShot icon in the toolbar

### 2. Pick a Scrollable Area

3. Hover over the page — scrollable areas are outlined in green
4. Click a green-outlined area to begin capture
5. Wait while ScrollShot scrolls and captures the content

### 3. Save

6. A single long PNG is downloaded automatically
7. Press `Esc` at any time before clicking to cancel

---

## 🚦 Requirements

* Any Chromium-based browser (Chrome, Edge, Brave, Opera, Vivaldi)
* Developer mode enabled for loading unpacked, until a store listing exists

---

## 🔧 Troubleshooting

### Common Issues

1. **"This area is not scrollable"** — the hovered element has no scrollable ancestor; hover over a container that actually scrolls (overflow auto/scroll)
2. **Capture fails on very tall pages** — Chrome has memory and canvas-size limits; try a smaller scrollable area
3. **Repeated or missing content** — lazy-loaded content, animations, or sticky headers can affect capture on some sites
4. **Chrome internal pages can't be captured** — `chrome://` pages and the Chrome Web Store are not supported
5. **Screenshot failed / reload needed** — reload the page and try again if the content script loses its connection

---

## 📜 License [![MIT License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

This project is licensed under the MIT License.

---

> A small, focused extension that does one thing — capture a scrollable box into one long screenshot — and does it anywhere.
