# Alpha.Project

One-page scroll site: a WebGL ice-cave journey scrubbed by scroll, a
preloader that melts away, frosted-glass cards and a custom ring cursor.

## Run

```bash
npm install
npm run dev
```

## Build

```bash
npm run build      # type-checks, then bundles to dist/
npm run preview    # serves the production build
```

## Where things live

| What | Where |
|---|---|
| Motion numbers (timing, smoothing, frame count) | `src/config.ts` |
| Visual tokens (colors, sizes, the `--u` unit) | `src/styles/tokens.css` |
| Frame loading (priority queue) | `src/lib/sequence.ts` |
| Cave renderer (colour + depth parallax) | `src/lib/depthRenderer.ts` |
| Preloader burn shader | `src/lib/burnRenderer.ts` |
| Glass copies behind pill/cards | `src/lib/glassBlur.ts` |
| Copy blocks' content | `App.tsx` (`CopyState` props) |
| Card texts | `src/components/GlassCards.tsx` |
| Nav labels | `src/components/Header.tsx` |

Imagery loads from `https://assets.uberdesigner.ai/alpha-project/` —
frames `cave-000.jpg` … `cave-119.jpg` with depth maps `depth-000.webp` …
`depth-119.webp`. Swap the URLs in `src/config.ts` to use your own set;
keep `FRAME_COUNT` in step.
