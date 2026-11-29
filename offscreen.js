chrome.runtime.onMessage.addListener(msg => {
  if (msg?.type !== "STITCH_IMAGES") return;
  stitch(msg).then(dataUrl => chrome.runtime.sendMessage({ id: msg.id, ok: true, dataUrl }))
    .catch(e => chrome.runtime.sendMessage({ id: msg.id, ok: false, error: String(e?.message || e) }));
});
async function stitch({ segments, width, height }) {
  if (!segments.length) throw new Error("No captured frames.");
  const first = await loadImage(segments[0].dataUrl);
  const scale = first.width / segments[0].viewportWidth;
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const ctx = canvas.getContext("2d");
  let y = 0;
  for (const s of segments) {
    const img = await loadImage(s.dataUrl);
    const sx = Math.round(s.cropX * scale), sy = Math.round(s.cropY * scale);
    const sw = Math.min(img.width - sx, Math.round(s.cropW * scale));
    const sh = Math.min(img.height - sy, Math.round(s.cropH * scale));
    if (sw > 0 && sh > 0) { ctx.drawImage(img, sx, sy, sw, sh, 0, y, canvas.width, sh); y += sh; }
  }
  return canvas.toDataURL("image/png");
}
function loadImage(src) {
  return new Promise((resolve,reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not load captured frame."));
    img.src = src;
  });
}