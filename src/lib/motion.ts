import { ENTER_RISE, EXIT_LIFT, type Timing } from "../config";

/* ─── Math helpers ─────────────────────────────────────────────────────────── */

export const clamp = (v: number, lo: number, hi: number) =>
  Math.min(Math.max(v, lo), hi);

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Frame-rate independent easing toward a target (factor is per 60 fps frame). */
export const damp = (
  current: number,
  target: number,
  factor: number,
  dt: number,
) => {
  const k = 1 - Math.pow(1 - factor, clamp(dt, 0, 100) / 16.67);
  return lerp(current, target, k);
};

export const smoothstep = (t: number) => t * t * (3 - 2 * t);

export const invLerp = (a: number, b: number, v: number) =>
  clamp((v - a) / (b - a || 1), 0, 1);

export const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

/* ─── Scroll states for the copy blocks / cards ─────────────────────────────── */

export interface SectionState {
  opacity: number;
  y: number;
  visible: boolean;
}

/**
 * Opacity + vertical offset for a chapter from its timing entry.
 * Rises in over `enter`, solid in between, lifts out over `exit`.
 */
export function stateStyle(progress: number, t: Timing): SectionState {
  let opacity = 1;
  let y = 0;

  if (t.enter && progress < t.enter[1]) {
    const k = smoothstep(invLerp(t.enter[0], t.enter[1], progress));
    opacity = k;
    y = lerp(ENTER_RISE, 0, k);
  } else if (t.exit && progress > t.exit[0]) {
    const k = smoothstep(invLerp(t.exit[0], t.exit[1], progress));
    opacity = 1 - k;
    y = lerp(0, EXIT_LIFT, k);
  }

  return { opacity, y, visible: opacity > 0.002 };
}

/** Apply a SectionState to a DOM element, scaling y by the design unit. */
export function applyState(
  el: HTMLElement,
  s: SectionState,
  unit: number,
): void {
  el.style.opacity = String(s.opacity);
  el.style.transform = `translate3d(0, ${s.y * unit}px, 0)`;
  el.style.visibility = s.visible ? "visible" : "hidden";
}
