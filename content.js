(() => {
  // Clicking the toolbar icon again re-injects this file: close the open selector.
  if (window.__boxLongShotCancel) {
    window.__boxLongShotCancel();
    return;
  }

  const overlay = document.createElement("div");
  Object.assign(overlay.style, {
    position: "fixed", inset: "0", zIndex: "2147483647",
    cursor: "crosshair", background: "rgba(10,20,35,.06)"
  });
  const tip = document.createElement("div");
  Object.assign(tip.style, {
    position: "fixed", top: "14px", left: "50%", transform: "translateX(-50%)",
    zIndex: "1", background: "#111827", color: "white", padding: "10px 14px",
    borderRadius: "8px", font: "14px/1.4 Arial,sans-serif",
    boxShadow: "0 3px 16px #0005", pointerEvents: "none", whiteSpace: "nowrap"
  });
  tip.textContent = "Hover a scrollable box — or anywhere else for the full page · Esc or click the toolbar icon again to cancel";
  overlay.appendChild(tip);
  const outline = document.createElement("div");
  Object.assign(outline.style, {
    position: "fixed", border: "2px solid #f97316", background: "rgba(249,115,22,.10)",
    boxSizing: "border-box", pointerEvents: "none", zIndex: "2147483647"
  });
  overlay.appendChild(outline);
  document.documentElement.appendChild(overlay);

  let current = null;
  let currentScroll = null;
  let pageMode = false;
  let busy = false;

  function getPageScroller() {
    return document.scrollingElement || document.documentElement;
  }
  function isScrollable(el) {
    if (!el || el === document.documentElement || el === document.body) return false;
    const cs = getComputedStyle(el);
    const oy = cs.overflowY;
    return el.scrollHeight > el.clientHeight + 3 &&
      (oy === "auto" || oy === "scroll" || oy === "overlay");
  }
  function scrollableAncestor(el) {
    for (let n = el; n && n !== document.body && n !== document.documentElement; n = n.parentElement) {
      if (isScrollable(n)) return n;
    }
    return null;
  }
  function canCapturePage() {
    const page = getPageScroller();
    return !!page && page.scrollHeight > window.innerHeight + 3;
  }
  function cleanup() {
    overlay.remove();
    window.removeEventListener("keydown", onKey, true);
    window.__boxLongShotCancel = null;
  }
  function cancel() { if (!busy) cleanup(); }
  function onKey(e) { if (e.key === "Escape") cancel(); }
  window.__boxLongShotCancel = cancel;
  window.addEventListener("keydown", onKey, true);

  overlay.addEventListener("mousemove", (e) => {
    if (busy) return;
    overlay.style.display = "none";
    const el = document.elementFromPoint(e.clientX, e.clientY);
    overlay.style.display = "";
    if (!el || el === overlay || overlay.contains(el)) return;

    current = el;
    currentScroll = scrollableAncestor(el);
    pageMode = !currentScroll && canCapturePage();
    const capturePage = pageMode;
    const r = currentScroll ? currentScroll.getBoundingClientRect()
      : capturePage ? { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight }
      : el.getBoundingClientRect();
    const green = !!currentScroll || capturePage;

    outline.style.borderColor = green ? "#16a34a" : "#f97316";
    outline.style.background = green ? "rgba(22,163,74,.10)" : "rgba(249,115,22,.10)";
    Object.assign(outline.style, {
      left: `${r.left}px`, top: `${r.top}px`,
      width: `${Math.max(0, r.width)}px`, height: `${Math.max(0, r.height)}px`
    });
    tip.textContent = currentScroll
      ? "✓ Scrollable area — click to capture"
      : capturePage
        ? "✓ Full page — click to capture the whole page"
        : "Nothing to scroll here — this page cannot scroll";
  });

  overlay.addEventListener("click", async (e) => {
    e.preventDefault(); e.stopPropagation();
    if (!current || busy) return;
    const target = currentScroll;
    const capturePage = !target && pageMode;
    if (!target && !capturePage) {
      tip.textContent = "Nothing to scroll here — this page cannot scroll.";
      return;
    }
    busy = true;
    // Keep the overlay blocking input, but make it invisible to the captures.
    outline.style.display = "none";
    tip.style.display = "none";
    overlay.style.background = "transparent";
    overlay.style.cursor = "progress";

    let data;
    if (target) {
      const r = target.getBoundingClientRect();
      const id = "__box_longshot_" + Math.random().toString(36).slice(2);
      target.setAttribute("data-box-longshot-id", id);
      data = {
        elementId: id,
        left: Math.max(0, Math.round(r.left)),
        top: Math.max(0, Math.round(r.top)),
        width: Math.min(Math.round(r.width), window.innerWidth - Math.max(0, Math.round(r.left))),
        clientHeight: target.clientHeight,
        scrollHeight: target.scrollHeight,
        originalScrollTop: target.scrollTop,
        originalScrollLeft: target.scrollLeft,
        viewportWidth: window.innerWidth,
        originalWindowY: window.scrollY
      };
    } else {
      data = {
        mode: "page",
        width: Math.max(1, document.documentElement.clientWidth || window.innerWidth),
        viewportWidth: window.innerWidth,
        viewportHeight: window.innerHeight,
        scrollHeight: getPageScroller().scrollHeight,
        originalWindowX: window.scrollX,
        originalWindowY: window.scrollY
      };
    }
    try {
      const result = await chrome.runtime.sendMessage({ type: "MAKE_LONG_SCREENSHOT", data });
      if (!result?.ok) {
        alert("Screenshot failed: " + (result?.error || "Unknown error"));
      }
    } catch (err) {
      alert("Screenshot failed. Reload the page and try again.");
    } finally {
      if (target) target.removeAttribute("data-box-longshot-id");
      cleanup();
    }
  }, true);
})();
