/* ────────────────────────────────────────────────────────────────────────────
   Glass copies: each canvas[data-blur] in the document is redrawn every
   frame as a blurred copy of the cave canvas behind its parent element.

   Performance: getBoundingClientRect is expensive (forces layout flush).
   We cache the cave rect and each host's rect between frames and only
   re-read them when the cache is marked dirty (on resize).
   ──────────────────────────────────────────────────────────────────────────── */

interface HostCache {
  canvas: HTMLCanvasElement;
  host: HTMLElement;
  blur: number;
  rect: DOMRect | null; // null = needs re-read
}

let caveRectCache: DOMRect | null = null;
let hostCaches: HostCache[] = [];

/** Call this on window resize so rects are re-read on the next frame. */
export function invalidateGlassCache() {
  caveRectCache = null;
  for (const c of hostCaches) c.rect = null;
}

/** Rebuild the host list when the DOM changes (mounts/unmounts). */
function rebuildHosts() {
  const canvases = document.querySelectorAll<HTMLCanvasElement>("canvas[data-blur]");
  hostCaches = [];
  for (const canvas of canvases) {
    const host = canvas.parentElement as HTMLElement | null;
    if (!host) continue;
    hostCaches.push({ canvas, host, blur: Number(canvas.dataset.blur), rect: null });
  }
}

export function updateGlass(cave: HTMLCanvasElement) {
  // Rebuild host list if the number of canvases has changed
  const liveCount = document.querySelectorAll("canvas[data-blur]").length;
  if (hostCaches.length !== liveCount) rebuildHosts();

  // Cave rect: re-read only if cache is invalid
  if (!caveRectCache) caveRectCache = cave.getBoundingClientRect();
  const src = caveRectCache;
  if (!src.width || !src.height) return;

  const scale = cave.width / src.width; // device px per CSS px

  for (const hc of hostCaches) {
    const { canvas, host, blur } = hc;

    // Host rect: re-read only if cache is invalid
    if (!hc.rect) hc.rect = host.getBoundingClientRect();
    const r = hc.rect;

    if (!r.width || !r.height || getComputedStyle(host).visibility === "hidden")
      continue;

    const pad  = blur * 2;
    const cssW = r.width  + pad * 2;
    const cssH = r.height + pad * 2;
    const w = Math.max(1, Math.round(cssW * scale));
    const h = Math.max(1, Math.round(cssH * scale));

    if (canvas.width !== w || canvas.height !== h) {
      canvas.width  = w;
      canvas.height = h;
    }

    Object.assign(canvas.style, {
      left:   `${-pad}px`,
      top:    `${-pad}px`,
      width:  `${cssW}px`,
      height: `${cssH}px`,
    });

    const ctx = canvas.getContext("2d");
    if (!ctx) continue;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.filter = `blur(${blur * scale}px)`;
    ctx.drawImage(
      cave,
      -(r.left - src.left - pad) * scale,
      -(r.top  - src.top  - pad) * scale,
    );
    ctx.filter = "none";
  }
}
