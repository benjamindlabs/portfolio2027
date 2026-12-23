/* ────────────────────────────────────────────────────────────────────────────
   Every motion number of the scroll story, and the asset URLs.
   ──────────────────────────────────────────────────────────────────────────── */

export const FRAME_COUNT = 120;
export const SCROLL_SMOOTHING = 0.09; // per 60 fps frame
export const DEPTH_STRENGTH = { x: 0.0144, y: 0.0108 };
export const POINTER_SMOOTHING = 0.055; // per 60 fps frame
export const CURSOR_SMOOTHING = 0.2; // per 60 fps frame

/** Chapter timing, in scroll progress 0…1 */
export const TIMING = {
  hero: { exit: [0.16, 0.28] as const },
  mid: {
    enter: [0.38, 0.46] as const,
    exit: [0.58, 0.68] as const,
  },
  cards: { enter: [0.76, 0.84] as const },
  final: { enter: [0.82, 0.9] as const },
} as const;

export const ENTER_RISE = 24; // design px
export const EXIT_LIFT = -16; // design px

export const MIN_LOADER_MS = 1500;
export const LOADER_TIMEOUT_MS = 8000;
export const BURN_MS = 1150;
export const INTRO_AT_MS = 760;

export const PILL_BLUR = 16; // CSS px
export const CARD_BLUR = 24; // CSS px

/** A timing entry: enter and/or exit ranges in scroll progress. */
export interface Timing {
  enter?: readonly [number, number];
  exit?: readonly [number, number];
}

/** Remote assets — loaded with crossOrigin = "anonymous" (CORS-enabled CDN). */
export const ASSETS = {
  frame: (n: number) =>
    `https://assets.uberdesigner.ai/alpha-project/cave-${String(n).padStart(3, "0")}.jpg`,
  depth: (n: number) =>
    `https://assets.uberdesigner.ai/alpha-project/depth-${String(n).padStart(3, "0")}.webp`,
  logo: "https://assets.uberdesigner.ai/alpha-project/logo.svg",
  menu: "https://assets.uberdesigner.ai/alpha-project/menu.svg",
} as const;

/* ─── Portfolio conversion additions ─────────────────────────────────────── */

/** Cave frame per featured project (index into the frame sequence). */
export const PROJECT_FRAMES = [4, 20, 38, 56, 74, 92, 106, 118];

export const SLIDER = {
  damp: 0.14, // per 60 fps frame
  sideScale: 0.86,
  sideOpacity: 0.42,
  sideBlur: 3, // CSS px
  flick: 180, // ms of velocity carried into the snap
  clickSlop: 6, // px; a longer drag suppresses the click
  wheelThreshold: 40,
  wheelLockMs: 500,
  crossfadeMs: 900,
  parallax: { x: 14, y: 10 }, // design px
};

export const MARQUEE = { seconds: 55 };

export const REVEAL = { rise: 24, blur: 5, ms: 900, stagger: 80 }; // design px / px / ms
