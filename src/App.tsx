import { useEffect, useRef, useState } from "react";
import {
  BURN_MS,
  FRAME_COUNT,
  INTRO_AT_MS,
  LOADER_TIMEOUT_MS,
  MIN_LOADER_MS,
  POINTER_SMOOTHING,
  SCROLL_SMOOTHING,
  TIMING,
} from "./config";
import { Sequence } from "./lib/sequence";
import { DepthRenderer } from "./lib/depthRenderer";
import { BurnRenderer } from "./lib/burnRenderer";
import { updateGlass, invalidateGlassCache } from "./lib/glassBlur";
import {
  applyState,
  clamp,
  damp,
  easeInOutCubic,
  invLerp,
  stateStyle,
} from "./lib/motion";
import Header from "./components/Header";
import Preloader, { type Phase } from "./components/Preloader";
import Cursor from "./components/Cursor";
import CopyState from "./components/CopyState";
import GlassCards from "./components/GlassCards";
import SkillsDock from "./components/SkillsDock";
import Portfolio from "./components/Portfolio";
import styles from "./App.module.css";

export default function App() {
  /* ── refs ─────────────────────────────────────────────────────────────── */
  const mainRef      = useRef<HTMLElement>(null);
  const stageRef     = useRef<HTMLDivElement>(null);
  const caveHostRef  = useRef<HTMLDivElement>(null);
  const probeRef     = useRef<HTMLDivElement>(null);
  const burnHostRef  = useRef<HTMLDivElement>(null);
  const headerRef    = useRef<HTMLElement | null>(null);

  const heroRef       = useRef<HTMLElement | null>(null);
  const letsBuildRef  = useRef<HTMLElement | null>(null); // "Let's build / what matters." (TIMING.mid)
  const cardsRef      = useRef<HTMLDivElement | null>(null);
  const skillsDockRef = useRef<HTMLDivElement | null>(null); // SkillsDock (TIMING.final)

  /* ── app state ────────────────────────────────────────────────────────── */
  const [phase, setPhase] = useState<Phase>("loading");
  const [counter, setCounter] = useState(0);
  const introStarted = phase === "ready" || phase === "done";

  useEffect(() => {
    const main    = mainRef.current!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let alive         = true;
    let rafCounter    = 0;
    let rafBurn       = 0;
    let timeoutHandle: ReturnType<typeof setTimeout> | null = null;

    /* ── assets & fonts ─────────────────────────────────────────────── */
    const seq = new Sequence();
    let frame0Settled = false;
    seq.onSettle((n, ok) => {
      if (n === 0) {
        frame0Settled = true;
        if (!ok) console.warn("[loader] frame 0 failed; opening anyway");
      }
    });
    seq.load();

    let fontsSettled = false;
    void Promise.all([
      document.fonts.load('400 1em "Instrument Sans"').catch((e) => {
        console.warn("[fonts] Instrument Sans failed", e);
      }),
      document.fonts.load('italic 400 1em "Instrument Serif"').catch((e) => {
        console.warn("[fonts] Instrument Serif failed", e);
      }),
    ]).then(() => { fontsSettled = true; });

    let forced = false;
    timeoutHandle = setTimeout(() => { forced = true; }, LOADER_TIMEOUT_MS);

    /* ── renderers ───────────────────────────────────────────────────── */
    let burnStarted = false;
    let doneReached = false;

    const cave = new DepthRenderer();
    cave.attach(caveHostRef.current!);

    const burn = new BurnRenderer();
    burn.attach(burnHostRef.current!);
    burn.setSize();
    burn.render(0);

    /* ── design unit — cached in a ref, only recomputed on resize ───────── */
    let cachedUnit = probeRef.current!.getBoundingClientRect().width / 100;
    const unit = () => cachedUnit;

    /* ── pointer parallax ─────────────────────────────────────────────── */
    let ptx = 0, pty = 0, px = 0, py = 0;

    const onPointerMove = (e: PointerEvent) => {
      if (reduced) return;
      ptx = (e.clientX / window.innerWidth  - 0.5) * 2;
      pty = (0.5 - e.clientY / window.innerHeight) * 2;
    };
    const onPointerLeave = () => { ptx = 0; pty = 0; };

    /* ── resize ───────────────────────────────────────────────────────── */
    const onResize = () => {
      cave.setSize();
      burn.setSize();
      cachedUnit = probeRef.current!.getBoundingClientRect().width / 100;
      invalidateGlassCache();
      if (!burnStarted && !doneReached) burn.render(0);
    };

    /* ── word / detail refs for "Let's build" (uses TIMING.mid) ──────── */
    const letsBuildWords = Array.from(
      letsBuildRef.current!.querySelectorAll<HTMLElement>("[data-word]"),
    );
    const letsBuildDetail = letsBuildRef.current!.querySelector<HTMLElement>("[data-detail]")!;

    /* ── scroll loop ──────────────────────────────────────────────────── */
    let progress  = 0;
    let lastLoop  = performance.now();
    let loopRaf   = 0;
    let loopRunning = false;
    let lastScrollY = window.scrollY;
    let lastDockVisible: boolean | null = null;

    const startMainLoop = () => {
      if (loopRunning) return;
      loopRunning = true;
      lastLoop = performance.now();
      loopRaf = requestAnimationFrame(loop);
    };

    const loop = (now: number) => {
      loopRaf = requestAnimationFrame(loop);
      const dt = Math.min(Math.max(now - lastLoop, 0), 100);
      lastLoop = now;

      /* scroll progress */
      const rect   = main.getBoundingClientRect();
      const denom  = Math.max(1, main.offsetHeight - window.innerHeight);
      const target = clamp(-rect.top / denom, 0, 1);
      progress     = damp(progress, target, SCROLL_SMOOTHING, dt);

      /* header surface switch */
      const headerEl = headerRef.current;
      if (headerEl) {
        const next = rect.bottom < headerEl.offsetHeight + 20 ? "solid" : "cave";
        if (headerEl.dataset.surface !== next) headerEl.dataset.surface = next;
      }

      const stageVisible = rect.bottom > 0;

      /* pointer easing */
      if (!reduced) {
        px = damp(px, ptx, POINTER_SMOOTHING, dt);
        py = damp(py, pty, POINTER_SMOOTHING, dt);
      }

      /* cave draw */
      const index = Math.round(progress * (FRAME_COUNT - 1));
      seq.request(index);
      const frame = seq.nearest(index);
      if (stageVisible) {
        cave.setSize();
        if (frame) cave.draw(frame.color, frame.depth, px, py);
        if (cave.canvas) updateGlass(cave.canvas);
      }

      const u = unit();

      /* hero */
      applyState(heroRef.current!, stateStyle(progress, TIMING.hero), u);

      /* "Let's build / what matters." — mid slot with word-by-word reveal */
      const lb = letsBuildRef.current!;
      applyState(lb, stateStyle(progress, TIMING.mid), u);
      if (TIMING.mid.enter) {
        const local = invLerp(TIMING.mid.enter[0], TIMING.mid.enter[1], progress);
        const n = letsBuildWords.length;
        letsBuildWords.forEach((w, i) => {
          w.style.setProperty(
            "--reveal",
            String(clamp((local - (i / n) * 0.58) / 0.34, 0, 1)),
          );
        });
        letsBuildDetail.style.setProperty(
          "--detail",
          String(clamp((local - 0.62) / 0.38, 0, 1)),
        );
      }

      /* glass cards */
      applyState(cardsRef.current!, stateStyle(progress, TIMING.cards), u);

      /* skills dock — TIMING.final (enter only, stays visible to the end) */
      const dockState = stateStyle(progress, TIMING.final);
      const dockEl    = skillsDockRef.current;
      if (dockEl) {
        dockEl.style.opacity    = String(dockState.opacity);
        dockEl.style.transform  = `translate3d(0, ${dockState.y * u}px, 0)`;
        dockEl.style.visibility = dockState.visible ? "visible" : "hidden";
        // Pause CSS animations while the dock is hidden; toggle only on change
        const nowVisible = dockState.visible;
        if (nowVisible !== lastDockVisible) {
          dockEl.dataset.visible = nowVisible ? "true" : "false";
          lastDockVisible = nowVisible;
        }
      }
      /* sleep when scroll has settled and the stage is off-screen */
      const scrollSettled = Math.abs(progress - target) < 0.0005;
      const offScreen = !stageVisible;
      if (scrollSettled && offScreen) {
        loopRunning = false;
        cancelAnimationFrame(loopRaf);
      }
    };
    loopRaf = requestAnimationFrame(loop);
    loopRunning = true;

    /* Wake the main loop on scroll */
    const onScroll = () => {
      const y = window.scrollY;
      if (y !== lastScrollY) {
        lastScrollY = y;
        // The cave rect position changes with scroll — invalidate the cache
        invalidateGlassCache();
        startMainLoop();
      }
    };

    /* ── preloader sequence ───────────────────────────────────────────── */
    const start = performance.now();

    const counterLoop = (now: number) => {
      if (!alive) return;
      const elapsed = Math.max(0, now - start);
      const ready   = forced || (frame0Settled && fontsSettled);
      const value   = Math.floor(
        Math.min(elapsed / MIN_LOADER_MS, 1, ready ? 1 : 0.99) * 100,
      );
      setCounter(value);

      if (elapsed >= MIN_LOADER_MS && ready) {
        setCounter(100);
        if (reduced) {
          setPhase("ready");
          timeoutHandle = setTimeout(() => {
            if (alive) { doneReached = true; setPhase("done"); }
          }, 200);
        } else {
          burnStarted = true;
          setPhase("burning");
          const burnStart  = now;
          let introFired   = false;

          const burnLoop = (t: number) => {
            if (!alive) return;
            const raw = Math.min(Math.max(0, t - burnStart) / BURN_MS, 1);
            burn.render(easeInOutCubic(raw));
            if (!introFired && t - burnStart >= INTRO_AT_MS) {
              introFired = true;
              setPhase("ready");
            }
            if (raw >= 1) {
              doneReached = true;
              setPhase("done");
              return;
            }
            rafBurn = requestAnimationFrame(burnLoop);
          };
          rafBurn = requestAnimationFrame(burnLoop);
        }
        return;
      }
      rafCounter = requestAnimationFrame(counterLoop);
    };
    rafCounter = requestAnimationFrame(counterLoop);

    /* ── anchor navigation (instant, never smooth) ───────────────────── */
    const onAnchorClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href^='#']");
      if (!a) return;
      const href = a.getAttribute("href");
      if (!href || href === "#") return;
      const el = document.getElementById(href.slice(1));
      if (!el) return;
      e.preventDefault();
      el.scrollIntoView({ behavior: "instant" as ScrollBehavior, block: "start" });
    };

    /* ── listeners ────────────────────────────────────────────────────── */
    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("click", onAnchorClick);
    document.documentElement.addEventListener("mouseleave", onPointerLeave);

    /* ── cleanup ──────────────────────────────────────────────────────── */
    return () => {
      alive = false;
      cancelAnimationFrame(loopRaf);
      cancelAnimationFrame(rafCounter);
      cancelAnimationFrame(rafBurn);
      if (timeoutHandle) clearTimeout(timeoutHandle);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("click", onAnchorClick);
      document.documentElement.removeEventListener("mouseleave", onPointerLeave);
      seq.dispose();
      cave.dispose();
      burn.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <Header revealed={introStarted} rootRef={headerRef} />

      <main ref={mainRef} id="top" className={styles.main}>
        <div ref={stageRef} className={styles.stage}>
          {/* cave canvas */}
          <div ref={caveHostRef} className={styles.caveHost} />

          {/* shade over the cave */}
          <div className={styles.shade} />

          {/* content layer */}
          <div className={styles.content}>
            <GlassCards rootRef={cardsRef} />

            {/*
             * Skills dock — TIMING.final (0.82–0.90 enter, no exit, stays).
             * Rendered first so it is below the copy block in z-order.
             */}
            <SkillsDock rootRef={skillsDockRef} />

            {/* "Let's build / what matters." — TIMING.mid (0.38–0.68) */}
            <CopyState
              as="h2"
              rootRef={letsBuildRef}
              hidden
              line1={["Let's", "build"]}
              line2={["what", "matters."]}
              paragraph="Open to remote work worldwide. Tell me about your project."
              buttonLabel="Get in touch"
              buttonHref="#contact"
            />

            {/* Hero — always first in DOM so it paints on top */}
            <CopyState
              as="h1"
              rootRef={heroRef}
              intro={introStarted}
              line1={["Full-stack", "systems."]}
              line2={["Built", "to", "ship."]}
              paragraph="Full-stack developer and AI engineer. I build web products and AI-powered tools solo, from database to deployment."
              buttonLabel="View projects"
              buttonHref="#projects"
            />
          </div>

          <Preloader phase={phase} counter={counter} burnHostRef={burnHostRef} />

          {/* design-unit probe */}
          <div ref={probeRef} className={styles.probe} aria-hidden="true" />
        </div>
      </main>

      <Portfolio />
      <Cursor />
    </>
  );
}
