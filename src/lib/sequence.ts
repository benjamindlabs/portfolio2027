import { ASSETS, FRAME_COUNT } from "../config";

/* ────────────────────────────────────────────────────────────────────────────
   Frame sequence loader.
   Order: frame 0 → frames 1–8 at once → then batches of 4, 20 ms apart,
   each batch waiting for the previous to settle. A frame that fails is
   logged once and never retried. request() jumps the queue for the frame
   the scroll currently wants.
   ──────────────────────────────────────────────────────────────────────────── */

export interface FrameData {
  color: HTMLImageElement;
  depth: HTMLImageElement;
}

export class Sequence {
  private frames: (FrameData | null)[] = new Array(FRAME_COUNT).fill(null);
  private loading = new Set<number>();
  private failed = new Set<number>();
  private timer: ReturnType<typeof setTimeout> | null = null;
  private alive = true;
  private started = false;
  private notify: ((n: number, ok: boolean) => void) | null = null;

  /** Set before load() to hear when a frame settles (loaded or failed). */
  onSettle(cb: (n: number, ok: boolean) => void) {
    this.notify = cb;
  }

  load() {
    if (this.started) return;
    this.started = true;

    void this.loadFrame(0)
      .then(() => {
        if (!this.alive) return;
        // frames 1–8 at once
        const first: Promise<void>[] = [];
        for (let n = 1; n <= 8 && n < FRAME_COUNT; n++) {
          first.push(this.loadFrame(n));
        }
        return Promise.all(first);
      })
      .then(() => this.runBatches(9));
  }

  private runBatches(start: number) {
    if (!this.alive || start >= FRAME_COUNT) return;
    const end = Math.min(start + 4, FRAME_COUNT);
    const batch: Promise<void>[] = [];
    for (let n = start; n < end; n++) {
      if (!this.frames[n] && !this.loading.has(n) && !this.failed.has(n)) {
        batch.push(this.loadFrame(n));
      }
    }
    void Promise.all(batch).then(() => {
      if (!this.alive) return;
      this.timer = setTimeout(() => this.runBatches(end), 20);
    });
  }

  /** The frame the scroll asks for loads at once, outside the batches. */
  request(index: number) {
    if (index < 0 || index >= FRAME_COUNT) return;
    if (
      this.frames[index] ||
      this.loading.has(index) ||
      this.failed.has(index)
    )
      return;
    void this.loadFrame(index);
  }

  private loadFrame(n: number): Promise<void> {
    this.loading.add(n);
    const color = this.loadImage(ASSETS.frame(n));
    const depth = this.loadImage(ASSETS.depth(n));
    return Promise.all([color, depth]).then(([c, d]) => {
      this.loading.delete(n);
      if (c && d) {
        this.frames[n] = { color: c, depth: d };
        this.notify?.(n, true);
      } else {
        if (!this.failed.has(n)) {
          this.failed.add(n);
          console.warn(`[sequence] frame ${n} failed to load`);
        }
        this.notify?.(n, false);
      }
    });
  }

  private loadImage(url: string): Promise<HTMLImageElement | null> {
    return new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = url;
    });
  }

  get(n: number): FrameData | null {
    return this.frames[n] ?? null;
  }

  /** Nearest loaded frame to `index`: index, index−1, index+1, index−2, … */
  nearest(index: number): FrameData | null {
    for (let off = 0; ; off++) {
      const a = index - off;
      const b = index + off;
      if (a >= 0 && this.frames[a]) return this.frames[a];
      if (b < FRAME_COUNT && this.frames[b]) return this.frames[b];
      if (a < 0 && b >= FRAME_COUNT) return null;
    }
  }

  dispose() {
    this.alive = false;
    if (this.timer) clearTimeout(this.timer);
  }
}
