import { useCallback, useEffect, useRef, useState } from "react";
import { ASSETS, PROJECT_FRAMES, SLIDER, POINTER_SMOOTHING } from "../../config";
import { PROJECTS, type Project } from "../../content/portfolio";
import { clamp, damp, lerp } from "../../lib/motion";
import { useReveal } from "../../lib/useReveal";
import MediaSlot from "../MediaSlot";
import SectionHeadline from "../SectionHeadline";
import MoreWork from "./MoreWork";
import sh from "./Section.module.css";
import styles from "./Projects.module.css";

const N = PROJECTS.length;

function urlFor(i: number) {
  return ASSETS.frame(PROJECT_FRAMES[i] ?? 0);
}

/** the project monogram for placeholders */
function initials(p: Project) {
  const words = p.title.replace(/[^a-zA-Z0-9 ]/g, "").split(" ");
  if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
  return p.title.slice(0, 2).toUpperCase();
}

export default function Projects() {
  const [active, setActive] = useState(0);

  const sectionRef = useReveal<HTMLElement>(); // drives the entrance + in-view
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const probeRef = useRef<HTMLDivElement>(null);
  const slideRefs = useRef<(HTMLElement | null)[]>([]);
  const backdropRef = useRef<HTMLDivElement>(null);

  /* backdrop crossfade state */
  const [layers, setLayers] = useState<{
    a: string;
    b: string;
    top: "a" | "b";
  }>({ a: urlFor(0), b: "", top: "a" });

  /* per-frame values shared with the loop */
  const posRef = useRef(0);
  const targetRef = useRef(0);
  const activeRef = useRef(0);
  const draggingRef = useRef(false);
  const pointerRef = useRef({ x: 0, y: 0, tx: 0, ty: 0, last: 0 });
  const enterRef = useRef<{ start: number; done: boolean }>({
    start: 0,
    done: false,
  });

  const go = useCallback((i: number) => {
    targetRef.current = clamp(i, 0, N - 1);
    scheduleAuto(); // reset the auto timer on manual navigation
    wake();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* the mechanics loop — written once; woken by input */
  const wakeRef = useRef<() => void>(() => {});
  function wake() {
    wakeRef.current();
  }

  /* ── auto-advance ──────────────────────────────────────────────────────
   * Advances one slide every 4 s while the slider is in view and not
   * hovered or dragged. Any manual navigation resets the timer.
   */
  const AUTO_MS = 3000;  // 3 seconds
  const inViewRef       = useRef(false);
  const autoTimerRef    = useRef<ReturnType<typeof setTimeout> | null>(null);

  const scheduleAuto = useCallback(() => {
    if (autoTimerRef.current) clearTimeout(autoTimerRef.current);
    autoTimerRef.current = setTimeout(() => {
      if (inViewRef.current && !draggingRef.current) {
        const next = (activeRef.current + 1) % N;
        targetRef.current = next;
        wakeRef.current();
      }
      scheduleAuto();
    }, AUTO_MS);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    scheduleAuto();
    return () => { if (autoTimerRef.current) clearTimeout(autoTimerRef.current); };
  }, [scheduleAuto]);

  useEffect(() => {
    const section = sectionRef.current!;
    const viewport = viewportRef.current!;
    const track = trackRef.current!;
    const bar = barRef.current!;
    const backdrop = backdropRef.current!;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const slides = slideRefs.current;
    let raf = 0;
    let running = false;
    let last = performance.now();

    const unit = () =>
      probeRef.current!.getBoundingClientRect().width / 100;

    const measure = () => {
      const u = unit();
      const phone = window.innerWidth < 1024;
      const cardW = (phone ? 340 : 760) * u;
      const gap = (phone ? 20 : 40) * u;
      track.style.marginLeft = `${-cardW / 2}px`;
      return { pitch: cardW + gap, u, phone };
    };
    let m = measure();

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = clamp(now - last, 0, 100);
      last = now;

      const pos = posRef.current;
      const target = targetRef.current;

      if (draggingRef.current) {
        /* pos is driven directly by the drag handlers */
      } else if (reduced) {
        posRef.current = target;
      } else {
        posRef.current = damp(posRef.current, target, SLIDER.damp, dt);
      }
      const p = posRef.current;

      /* entrance (once) */
      let enter = 1;
      if (!enterRef.current.done) {
        if (!enterRef.current.start) enterRef.current.start = now;
        enter = clamp((now - enterRef.current.start) / 900, 0, 1);
        enter = 1 - Math.pow(1 - enter, 3); // ease-out
        if (enter >= 1) enterRef.current.done = true;
      }

      /* per-slide look from distance */
      for (let i = 0; i < N; i++) {
        const el = slides[i];
        if (!el) continue;
        const d = Math.abs(i - p);
        const t = Math.min(d, 1);
        const scale = lerp(1, SLIDER.sideScale, t);
        const op = lerp(1, SLIDER.sideOpacity, t);
        const blur = reduced ? 0 : t * SLIDER.sideBlur;

        let rise = 0;
        let enterOp = 1;
        if (!enterRef.current.done) {
          if (i === activeRef.current) {
            rise = (1 - enter) * 24 * m.u;
          } else {
            enterOp = Math.max(0, (enter - 0.15) / 0.85);
          }
        }

        el.style.transform = `translate3d(0, ${rise}px, 0) scale(${scale})`;
        el.style.opacity = String(op * enterOp);
        el.style.filter = blur > 0.01 ? `blur(${blur}px)` : "none";
        el.style.visibility = d > 1.6 ? "hidden" : "visible";
      }

      /* track + progress bar */
      track.style.transform = `translate3d(${-p * m.pitch}px, 0, 0)`;
      bar.style.transform = `translateX(${p * 100}%)`;

      /* backdrop parallax */
      if (!reduced) {
        const pt = pointerRef.current;
        pt.x = damp(pt.x, pt.tx, POINTER_SMOOTHING, dt);
        pt.y = damp(pt.y, pt.ty, POINTER_SMOOTHING, dt);
        backdrop.style.transform = `translate3d(${-pt.x * 14 * m.u}px, ${-pt.y * 10 * m.u}px, 0)`;
      }

      /* active index → React state (only on change) */
      const ai = Math.round(p);
      if (ai !== activeRef.current) {
        activeRef.current = ai;
        setActive(ai);
      }

      /* sleep when settled and the pointer is idle */
      const settled =
        !draggingRef.current &&
        Math.abs(p - target) < 0.001 &&
        enterRef.current.done;
      const pointerIdle = now - pointerRef.current.last > 300;
      if (settled && pointerIdle) {
        running = false;
        cancelAnimationFrame(raf);
      }
    };

    const startLoop = () => {
      if (running) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    };
    wakeRef.current = startLoop;

    /* in-view: start the entrance + set inViewRef for auto-advance */
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          inViewRef.current = e.isIntersecting;
          if (e.isIntersecting) startLoop();
        }
      },
      { threshold: 0.2 },
    );
    io.observe(section);

    /* pointer parallax targets */
    const onPointerMove = (e: PointerEvent) => {
      const pt = pointerRef.current;
      pt.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      pt.ty = (0.5 - e.clientY / window.innerHeight) * 2;
      pt.last = performance.now();
      if (!reduced) startLoop();
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    /* hover: pause auto-advance while the mouse is over the slider — REMOVED.
       The slider always auto-advances regardless of cursor position. */

    /* ── drag ── */
    let dragStartX = 0;
    let dragStartPos = 0;
    let dragLastX = 0;
    let dragLastT = 0;
    let velocity = 0; // px per ms
    let moved = 0;

    const onPointerDown = (e: PointerEvent) => {
      // Don't start drag tracking if the press is directly on a link/button
      const isInteractive = (e.target as Element | null)?.closest("a, button");
      if (isInteractive) return;
      draggingRef.current = true;
      dragStartX = dragLastX = e.clientX;
      dragStartPos = posRef.current;
      dragLastT = performance.now();
      velocity = 0;
      moved = 0;
      track.setPointerCapture(e.pointerId);
      scheduleAuto();
      startLoop();
    };

    const onPointerMoveDrag = (e: PointerEvent) => {
      if (!draggingRef.current) return;
      const dx = e.clientX - dragStartX;
      moved = Math.max(moved, Math.abs(dx));
      const now = performance.now();
      const dT = Math.max(1, now - dragLastT);
      velocity = (e.clientX - dragLastX) / dT;
      dragLastX = e.clientX;
      dragLastT = now;

      let raw = dragStartPos - dx / m.pitch;
      // rubber-band past the ends
      if (raw < -0.2) raw = -0.2 + (raw + 0.2) * 0.35;
      if (raw > N - 0.8) raw = N - 0.8 - (raw - (N - 0.8)) * 0.35;
      posRef.current = raw;
    };

    const onPointerUp = () => {
      if (!draggingRef.current) return;
      draggingRef.current = false;
      const dragPos = posRef.current;
      const startIdx = Math.round(dragStartPos);
      let t = Math.round(dragPos - (velocity * SLIDER.flick) / m.pitch);
      const fast = Math.abs(velocity) > 0.7;
      const lo = fast ? 0 : Math.max(0, startIdx - 1);
      const hi = fast ? N - 1 : Math.min(N - 1, startIdx + 1);
      targetRef.current = clamp(t, lo, hi);
      scheduleAuto();
      startLoop();
      // Reset moved after the click event that follows pointerup fires,
      // so the onClickCapture handler sees the correct drag distance.
      setTimeout(() => { moved = 0; }, 50);
    };

    const onClickCapture = (e: MouseEvent) => {
      // Never suppress clicks on links or buttons — the user meant to click.
      const isInteractive = (e.target as Element | null)?.closest("a, button");
      if (!isInteractive && moved > SLIDER.clickSlop) {
        e.preventDefault();
        e.stopPropagation();
      }
      moved = 0;
    };

    /* ── keyboard ── */
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") {
        targetRef.current = clamp(targetRef.current - 1, 0, N - 1);
        scheduleAuto();
        startLoop();
      } else if (e.key === "ArrowRight") {
        targetRef.current = clamp(targetRef.current + 1, 0, N - 1);
        scheduleAuto();
        startLoop();
      }
    };

    /* ── horizontal trackpad wheel ── */
    let wheelAcc = 0;
    let wheelLock = 0;
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; // vertical: page scrolls
      const now = performance.now();
      if (now < wheelLock) return;
      wheelAcc += e.deltaX;
      if (Math.abs(wheelAcc) >= SLIDER.wheelThreshold) {
        targetRef.current = clamp(
          targetRef.current + (wheelAcc > 0 ? 1 : -1),
          0,
          N - 1,
        );
        wheelAcc = 0;
        wheelLock = now + SLIDER.wheelLockMs;
        scheduleAuto();
        startLoop();
      }
    };

    const onResize = () => {
      m = measure();
      startLoop();
    };

    track.addEventListener("pointerdown", onPointerDown);
    track.addEventListener("pointermove", onPointerMoveDrag);
    track.addEventListener("pointerup", onPointerUp);
    track.addEventListener("pointercancel", onPointerUp);
    track.addEventListener("click", onClickCapture, true);
    window.addEventListener("resize", onResize, { passive: true });
    viewport.addEventListener("keydown", onKeyDown);
    viewport.addEventListener("wheel", onWheel, { passive: true });

    m = measure();
    startLoop();

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      track.removeEventListener("pointerdown", onPointerDown);
      track.removeEventListener("pointermove", onPointerMoveDrag);
      track.removeEventListener("pointerup", onPointerUp);
      track.removeEventListener("pointercancel", onPointerUp);
      track.removeEventListener("click", onClickCapture, true);
      window.removeEventListener("resize", onResize);
      viewport.removeEventListener("keydown", onKeyDown);
      viewport.removeEventListener("wheel", onWheel);
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, [sectionRef, scheduleAuto]);

  /* backdrop crossfade + neighbour preload on active change */
  useEffect(() => {
    const next = urlFor(active);
    setLayers((prev) => {
      if (prev.top === "a" ? prev.b === next : prev.a === next) return prev;
      const bottomKey = prev.top === "a" ? "b" : "a";
      return { ...prev, [bottomKey]: next } as typeof prev;
    });

    // preload the neighbours so the next crossfade is instant
    for (const n of [active - 1, active + 1]) {
      if (n < 0 || n >= N) continue;
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.src = urlFor(n);
    }
  }, [active]);

  const handleBottomLoad = () => {
    // the hidden layer finished loading: flip which is on top
    setLayers((prev) => {
      const loaded = prev.top === "a" ? prev.b : prev.a;
      if (!loaded) return prev;
      return { ...prev, top: prev.top === "a" ? "b" : "a" };
    });
  };

  return (
    <section
      id="projects"
      ref={sectionRef}
      className={`${sh.section} ${sh.night} ${styles.section}`}
    >
      {/* top bar: headline + counter + arrows */}
      <div className={styles.topBar}>
        <SectionHeadline line1={["Selected"]} line2={["work."]} />
        <div className={styles.controls} aria-label={`${active + 1} of ${N}`}>
          <div className={styles.counter} aria-hidden="true">
            <span className={`trim serif ${styles.counterNum}`}>
              <RollingNumber value={active + 1} />
            </span>
            <span className={styles.counterTotal}>
              {" / "}
              {String(N).padStart(2, "0")}
            </span>
          </div>
          <div className={styles.arrows}>
            <button
              aria-label="Previous project"
              className={styles.arrow}
              disabled={active === 0}
              onClick={() => go(Math.round(targetRef.current) - 1)}
            >
              <svg viewBox="0 0 24 24" className={styles.chevron} aria-hidden="true">
                <path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="1.5" />
              </svg>
            </button>
            <button
              aria-label="Next project"
              className={styles.arrow}
              disabled={active === N - 1}
              onClick={() => go(Math.round(targetRef.current) + 1)}
            >
              <svg viewBox="0 0 24 24" className={styles.chevron} aria-hidden="true">
                <path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="1.5" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* the slider */}
      <div
        ref={viewportRef}
        className={styles.viewport}
        tabIndex={0}
        role="region"
        aria-roledescription="carousel"
        aria-label="Featured projects"
      >
        {/* backdrop: cave frames, crossfading per slide */}
        <div className={styles.backdrop} aria-hidden="true">
          <div ref={backdropRef} className={styles.backdropParallax}>
            <img
              src={layers.a}
              alt=""
              crossOrigin="anonymous"
              className={`${styles.backdropImg} ${layers.top === "a" ? styles.backdropOn : ""}`}
              onLoad={layers.top === "a" ? undefined : handleBottomLoad}
            />
            <img
              src={layers.b || layers.a}
              alt=""
              crossOrigin="anonymous"
              className={`${styles.backdropImg} ${layers.top === "b" ? styles.backdropOn : ""}`}
              onLoad={layers.top === "b" ? undefined : handleBottomLoad}
            />
          </div>
          <div className={styles.backdropShade} />
        </div>

        {/* the track */}
        <div
          ref={trackRef}
          className={styles.track}
          data-cursor-label="Drag"
        >
          {PROJECTS.map((p, i) => (
            <article
              key={p.slug}
              ref={(el) => {
                slideRefs.current[i] = el;
              }}
              className={styles.slide}
              aria-current={i === active ? "true" : undefined}
            >
              <div className={styles.card} inert={i !== active}>
                <div className={styles.media}>
                  <MediaSlot
                    imageKey={`projects/${p.slug}`}
                    alt={`${p.title} screenshot`}
                    initials={initials(p)}
                    variant="screen"
                  />
                </div>
                <div className={styles.cardBody}>
                  <div className={styles.cardTop}>
                    <span className={styles.category}>{p.category}</span>
                    <span className={styles.statusChip}>
                      <i className={styles.statusDot} />
                      {p.status}
                    </span>
                  </div>
                  <span className={styles.period}>{p.period}</span>
                  <h3 className={styles.title}>{p.title}</h3>
                  <p className={styles.summary}>{p.summary}</p>
                  <div className={styles.chips}>
                    {p.stack.map((s) => (
                      <span key={s} className={styles.chip}>
                        {s}
                      </span>
                    ))}
                  </div>
                  {p.liveUrl || p.codeUrl ? (
                    <div className={styles.cardLinks}>
                      {p.liveUrl ? (
                        <a
                          href={p.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          data-cursor-label="Open"
                          className={styles.btnIce}
                        >
                          Live demo
                        </a>
                      ) : null}
                      {p.codeUrl ? (
                        <a
                          href={p.codeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={styles.btnGlass}
                        >
                          View code
                        </a>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              </div>

              {i !== active ? (
                <button
                  className={styles.showBtn}
                  aria-label={`Show ${p.title}`}
                  onClick={() => go(i)}
                />
              ) : null}
            </article>
          ))}
        </div>
      </div>

      {/* progress line */}
      <div className={styles.progressTrack} aria-hidden="true">
        <div
          ref={barRef}
          className={styles.progressBar}
          style={{ width: `${100 / N}%` }}
        />
      </div>

      {/* the unit probe for the slider's measurements */}
      <div ref={probeRef} className={styles.probe} aria-hidden="true" />

      <MoreWork />
    </section>
  );
}

/* ─── rolling counter digit ─────────────────────────────────────────────── */

function RollingNumber({ value }: { value: number }) {
  const [display, setDisplay] = useState(value);
  const [prev, setPrev] = useState<number | null>(null);

  useEffect(() => {
    if (value === display) return;
    setPrev(display);
    setDisplay(value);
    const t = setTimeout(() => setPrev(null), 400);
    return () => clearTimeout(t);
  }, [value, display]);

  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <span className={styles.roll}>
      {prev !== null ? (
        <span className={styles.rollOut} key={`p${prev}`}>
          {pad(prev)}
        </span>
      ) : null}
      <span className={styles.rollIn} key={`d${display}`}>
        {pad(display)}
      </span>
    </span>
  );
}
