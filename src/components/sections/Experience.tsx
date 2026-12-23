import { useEffect, useRef, useState } from "react";
import { ASSETS } from "../../config";
import { EXPERIENCE } from "../../content/portfolio";
import Reveal from "../Reveal";
import SectionHeadline from "../SectionHeadline";
import sh from "./Section.module.css";
import styles from "./Experience.module.css";

/* ─── Cave frames used as the backdrop ──────────────────────────────────────
   A hand-picked walk through the cave: entrance → tunnel → arch → ice mark.
   Add or remove frame numbers freely — they cycle in order, then loop.       */
const BG_FRAMES = [0, 15, 30, 45, 60, 75, 90, 105, 119];
const INTERVAL_MS = 3000;    // ms between crossfades
const CROSSFADE_MS = 900;    // must match the CSS transition

export default function Experience() {
  /* Two-layer crossfade state — same pattern as the Projects slider */
  const [layers, setLayers] = useState<{
    a: string; b: string; top: "a" | "b";
  }>({ a: ASSETS.frame(BG_FRAMES[0]), b: "", top: "a" });

  const indexRef   = useRef(0);
  const inViewRef  = useRef(false);
  const sectionRef = useRef<HTMLElement>(null);

  /* Preload the next frame so the crossfade is instant */
  const preload = (n: number) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = ASSETS.frame(BG_FRAMES[n]);
  };

  useEffect(() => {
    /* Preload frame 1 immediately */
    if (BG_FRAMES.length > 1) preload(1);

    /* IntersectionObserver — only cycle while the section is visible */
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) inViewRef.current = e.isIntersecting;
      },
      { threshold: 0.15 },
    );
    if (sectionRef.current) io.observe(sectionRef.current);

    const timer = setInterval(() => {
      if (!inViewRef.current) return; // paused when off-screen

      const nextIdx = (indexRef.current + 1) % BG_FRAMES.length;
      indexRef.current = nextIdx;
      const nextUrl = ASSETS.frame(BG_FRAMES[nextIdx]);

      /* Write the next URL into the bottom layer, then flip which is on top */
      setLayers((prev) => {
        const bottomKey = prev.top === "a" ? "b" : "a";
        return { ...prev, [bottomKey]: nextUrl };
        /* The flip (which layer is on top) happens in handleBottomLoad
           once the image has actually decoded, so we never show a blank frame */
      });

      /* Preload one ahead */
      const aheadIdx = (nextIdx + 1) % BG_FRAMES.length;
      preload(aheadIdx);
    }, INTERVAL_MS);

    return () => {
      clearInterval(timer);
      io.disconnect();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLoad = (layer: "a" | "b") => {
    /* Only flip when the layer that just loaded is the bottom (incoming) one */
    setLayers((prev) => {
      if (prev.top === layer) return prev; // already on top — nothing to do
      return { ...prev, top: layer };
    });
  };

  return (
    <section
      id="experience"
      ref={sectionRef}
      className={`${sh.section} ${sh.night} ${sh.hairlineTop} ${styles.section}`}
    >
      {/* ── cave backdrop ── */}
      <div className={styles.backdrop} aria-hidden="true">
        <img
          src={layers.a}
          alt=""
          crossOrigin="anonymous"
          className={`${styles.backdropImg} ${layers.top === "a" ? styles.backdropOn : ""}`}
          onLoad={() => handleLoad("a")}
        />
        <img
          src={layers.b || layers.a}
          alt=""
          crossOrigin="anonymous"
          className={`${styles.backdropImg} ${layers.top === "b" ? styles.backdropOn : ""}`}
          onLoad={() => handleLoad("b")}
        />
        {/* darkening overlay so the timeline text stays readable */}
        <div className={styles.backdropShade} />
      </div>

      {/* ── content ── */}
      <div className={`${sh.inner} ${styles.content}`}>
        <SectionHeadline
          line1={["Where", "I've"]}
          line2={["been", "building."]}
        />

        <div className={styles.timeline}>
          {EXPERIENCE.map((e) => (
            <Reveal key={`${e.period}-${e.title}`} className={styles.entryWrap}>
              <div className={styles.entry}>
                <span className={`trim serif ${styles.period}`}>{e.period}</span>
                <i className={styles.dot} aria-hidden="true" />
                <div className={styles.entryContent}>
                  <h3 className={styles.title}>{e.title}</h3>
                  <span className={styles.place}>{e.place}</span>
                  <p className={styles.note}>{e.note}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
