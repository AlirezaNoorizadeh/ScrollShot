(() => {
  if (window.__boxLongShotActive) return;
  window.__boxLongShotActive = true;

  const overlay = document.createElement("div");
  Object.assign(overlay.style, {
    position: "fixed", inset: "0", zIndex: "2147483647",
    cursor: "crosshair", background: "rgba(10,20,35,.06)"
  });
  const tip = document.createElement("div");
  Object.assign(tip.style, {
    position: "fixed", top: "14px", left: "50%", transform: "translateX(-50%)",
    background: "#111827", color: "white", padding: "10px 14px",
    borderRadius: "8px", font: "14px/1.4 Arial,sans-serif",
    boxShadow: "0 3px 16px #0005", pointerEvents: "none", whiteSpace: "nowrap"
  });
  tip.textContent = "Hover over a box; press Esc to cancel";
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
  let busy = false;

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
  function cleanup() {
    overlay.remove();
    window.removeEventListener("keydown", onKey, true);
    window.__boxLongShotActive = false;
  }
  function onKey(e) { if (e.key === "Escape" && !busy) cleanup(); }
  window.addEventListener("keydown", onKey, true);

  overlay.addEventListener("mousemove", (e) => {
    overlay.style.display = "none";
    const el = document.elementFromPoint(e.clientX, e.clientY);
    overlay.style.display = "";
    if (!el || el === overlay || overlay.contains(el)) return;
    current = el;
    currentScroll = scrollableAncestor(el);
    const target = currentScroll || el;
    const r = target.getBoundingClientRect();
    outline.style.borderColor = currentScroll ? "#16a34a" : "#f97316";
    outline.style.background = currentScroll ? "rgba(22,163,74,.10)" : "rgba(249,115,22,.10)";
    Object.assign(outline.style, {
      left: `${r.left}px`, top: `${r.top}px`,
      width: `${Math.max(0, r.width)}px`, height: `${Math.max(0, r.height)}px`
    });
    tip.textContent = currentScroll
      ? "✓ Scrollable area — click to capture"
      : "This area is not scrollable — select a green box";
  });

  overlay.addEventListener("click", async (e) => {
    e.preventDefault(); e.stopPropagation();
    if (!current || busy) return;
    const target = currentScroll;
    if (!target) {
      tip.textContent = "This area is not scrollable. Hover over a scrollable area.";
      return;
    }
    busy = true;
    const r = target.getBoundingClientRect();
    const id = "__box_longshot_" + Math.random().toString(36).slice(2);
    target.setAttribute("data-box-longshot-id", id);
    const data = {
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
    tip.textContent = "Scrolling and capturing content…";
    outline.style.display = "none";
    try {
      const result = await chrome.runtime.sendMessage({ type: "MAKE_LONG_SCREENSHOT", data });
      if (!result?.ok) {
        tip.textContent = "Error: " + (result?.error || "Screenshot failed");
        alert("Screenshot failed: " + (result?.error || "Unknown error"));
      }
    } catch (err) {
      alert("Screenshot failed. Reload the page and try again.");
    } finally {
      target.removeAttribute("data-box-longshot-id");
      cleanup();
    }
  }, true);
})();