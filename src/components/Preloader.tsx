import type { RefObject } from "react";
import styles from "./Preloader.module.css";

export type Phase = "loading" | "burning" | "ready" | "done";

interface PreloaderProps {
  phase: Phase;
  counter: number;
  burnHostRef: RefObject<HTMLDivElement | null>;
}

/** Full-screen preloader: the burn canvas (App drives it) + counter UI. */
export default function Preloader({
  phase,
  counter,
  burnHostRef,
}: PreloaderProps) {
  return (
    <section
      className={styles.root}
      data-ready={phase === "ready" || phase === "done" ? "" : undefined}
      data-done={phase === "done" ? "" : undefined}
    >
      <div ref={burnHostRef} className={styles.burnHost} />

      <div className={`${styles.ui} ${phase !== "loading" ? styles.out : ""}`}>
        <p role="status" aria-label="Loading" className={`trim serif ${styles.counter}`}>
          <span>{counter}</span>%
        </p>
        <div className={styles.track}>
          <div
            className={styles.bar}
            style={{ transform: `scaleX(${counter / 100})` }}
          />
        </div>
      </div>
    </section>
  );
}
