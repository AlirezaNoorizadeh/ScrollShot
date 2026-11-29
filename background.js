let busy = false;
chrome.action.onClicked.addListener(async (tab) => {
  if (!tab.id || busy) return;
  try { await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ["content.js"] }); }
  catch (e) { console.error(e); }
});
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg?.type !== "MAKE_LONG_SCREENSHOT" || !sender.tab?.id) return;
  if (busy) { sendResponse({ ok: false, error: "Another screenshot is already in progress." }); return; }
  busy = true;
  captureScrollableElement(sender.tab.id, msg.data)
    .then(() => sendResponse({ ok: true }))
    .catch(e => sendResponse({ ok: false, error: String(e?.message || e) }))
    .finally(() => { busy = false; });
  return true;
});
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function captureScrollableElement(tabId, data) {
  const { elementId, left, top, width, clientHeight, scrollHeight, originalScrollTop, originalScrollLeft, viewportWidth, originalWindowY } = data;
  const tab = await chrome.tabs.get(tabId);
  const segments = [];
  const maxScrollTop = Math.max(0, scrollHeight - clientHeight);
  const startTop = Math.min(originalScrollTop, maxScrollTop);
  const totalHeight = Math.max(1, scrollHeight - startTop);
  const positions = [startTop];
  while (positions[positions.length - 1] < maxScrollTop) {
    positions.push(Math.min(maxScrollTop, positions[positions.length - 1] + clientHeight));
  }

  try {
    let covered = 0;
    let previousPosition = null;
    for (const scrollTop of positions) {
      await chrome.scripting.executeScript({
        target: { tabId },
        func: (id, y, x) => {
          const el = document.querySelector(`[data-box-longshot-id="${CSS.escape(id)}"]`);
          if (!el) throw new Error("The selected area could not be found on the page.");
          el.scrollTop = y; el.scrollLeft = x;
        },
        args: [elementId, scrollTop, originalScrollLeft]
      });
      await sleep(700);
      let shot;
      try {
        shot = await chrome.tabs.captureVisibleTab(tab.windowId, { format: "png" });
      } catch (err) {
        if (!String(err?.message || err).includes("MAX_CAPTURE_VISIBLE_TAB_CALLS_PER_SECOND")) throw err;
        await sleep(1200);
        shot = await chrome.tabs.captureVisibleTab(tab.windowId, { format: "png" });
      }

      const overlap = previousPosition === null ? 0 : Math.max(0, clientHeight - (scrollTop - previousPosition));
      const newHeight = Math.min(clientHeight - overlap, totalHeight - covered);
      if (newHeight > 0) {
        segments.push({
          dataUrl: shot, cropX: left, cropY: top + overlap,
          cropW: width, cropH: newHeight, viewportWidth
        });
        covered += newHeight;
      }
      previousPosition = scrollTop;
      if (covered >= totalHeight) break;
    }

    const stitched = await stitchInOffscreen(segments, width, covered);
    const host = new URL(tab.url).hostname.replace(/^www\./i, "").replace(/[^a-zA-Z0-9.-]/g, "-") || "website";
    const stamp = new Date().toLocaleString("sv-SE").replace(" ", "_").replace(/:/g, "-").replace(/\./g, "-");
    await chrome.downloads.download({
      url: stitched,
      filename: `screenshot-${host}-${stamp}.png`,
      saveAs: true
    });
  } finally {
    await chrome.scripting.executeScript({
      target: { tabId },
      func: (id, y, x, winY) => {
        const el = document.querySelector(`[data-box-longshot-id="${CSS.escape(id)}"]`);
        if (el) { el.scrollTop = y; el.scrollLeft = x; el.removeAttribute("data-box-longshot-id"); }
        window.scrollTo({ top: winY, behavior: "instant" });
      },
      args: [elementId, originalScrollTop, originalScrollLeft, originalWindowY]
    }).catch(() => {});
  }
}
async function stitchInOffscreen(segments, width, height) {
  if (!await chrome.offscreen.hasDocument()) {
    await chrome.offscreen.createDocument({
      url: "offscreen.html", reasons: ["BLOBS"],
      justification: "Stitch viewport captures into one long PNG."
    });
  }
  return new Promise((resolve, reject) => {
    const id = crypto.randomUUID();
    const listener = msg => {
      if (msg?.id !== id) return;
      chrome.runtime.onMessage.removeListener(listener);
      msg.ok ? resolve(msg.dataUrl) : reject(new Error(msg.error || "Image stitching failed."));
    };
    chrome.runtime.onMessage.addListener(listener);
    chrome.runtime.sendMessage({ type: "STITCH_IMAGES", id, segments, width, height });
  });
}