import { useEffect, useRef } from "react";
import { CURSOR_SMOOTHING } from "../config";
import { damp } from "../lib/motion";
import styles from "./Cursor.module.css";

/**
 * Custom ring cursor. Its root's className is static; visibility, hover and
 * label state are managed with classList / textContent from one effect, so
 * React re-renders never wipe them.
 */
export default function Cursor() {
  const rootRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = rootRef.current!;
    const ring = ringRef.current!;
    const label = labelRef.current!;

    let alive = true;
    let raf = 0;
    let last = performance.now();
    let cursorRunning = false;

    const pos = {
      x: window.innerWidth / 2,
      y: window.innerHeight / 2,
    };
    const target = { x: pos.x, y: pos.y };

    const startCursorLoop = () => {
      if (cursorRunning) return;
      cursorRunning = true;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    };

    const onMove = (e: PointerEvent) => {
      target.x = e.clientX;
      target.y = e.clientY;
      root.classList.add("on");
      startCursorLoop(); // wake when the pointer moves
    };

    const onLeave = () => root.classList.remove("on");

    const onOver = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest?.(
        "a, button, [data-cursor-label]",
      );
      if (el) {
        ring.classList.add("hover");
        const holder = (e.target as Element).closest?.("[data-cursor-label]");
        const text = holder?.getAttribute("data-cursor-label");
        if (text) {
          label.textContent = text;
          label.classList.add("show");
        } else {
          label.classList.remove("show");
        }
      } else {
        ring.classList.remove("hover");
        label.classList.remove("show");
      }
    };

    const loop = (now: number) => {
      if (!alive) return;
      const dt = Math.min(Math.max(now - last, 0), 100);
      last = now;
      pos.x = damp(pos.x, target.x, CURSOR_SMOOTHING, dt);
      pos.y = damp(pos.y, target.y, CURSOR_SMOOTHING, dt);
      root.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;

      // Sleep once the cursor has settled to within 0.1px of the target
      const settled =
        Math.abs(pos.x - target.x) < 0.1 &&
        Math.abs(pos.y - target.y) < 0.1;
      if (settled) {
        cursorRunning = false;
        return; // don't re-request the next frame
      }
      raf = requestAnimationFrame(loop);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerover", onOver, { passive: true });
    document.documentElement.addEventListener("mouseleave", onLeave);

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onOver);
      document.documentElement.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  return (
    <div ref={rootRef} className={styles.root} aria-hidden="true">
      <div ref={ringRef} className={styles.ring} />
      <div className={styles.dot} />
      <span ref={labelRef} className={styles.label} />
    </div>
  );
}
