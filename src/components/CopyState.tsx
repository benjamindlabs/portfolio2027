import { Fragment, type CSSProperties, type RefObject } from "react";
import styles from "./CopyState.module.css";

interface CopyStateProps {
  as: "h1" | "h2";
  line1: string[];
  line2: string[];
  paragraph: string;
  buttonLabel?: string;
  buttonHref?: string;
  /** Hero only: M3's CSS keyframe intro */
  intro?: boolean;
  rootRef?: RefObject<HTMLElement | null>;
  /** Extra class on the root (e.g. hidden initial state) */
  hidden?: boolean;
  /** The last block sits slightly lower (28 / 18 bottom) */
  last?: boolean;
}

/**
 * One block of copy: two-line headline (word spans for the reveal) and a
 * copy column (paragraph + optional button). Words are numbered across
 * both lines via --i, with a normal space between them so phones can wrap.
 */
export default function CopyState({
  as,
  line1,
  line2,
  paragraph,
  buttonLabel,
  buttonHref,
  intro = false,
  rootRef,
  hidden = false,
  last = false,
}: CopyStateProps) {
  const Tag = as;
  let idx = 0;

  const word = (text: string) => {
    const i = idx++;
    return (
      <span
        data-word
        className={styles.word}
        style={{ "--i": i } as CSSProperties}
      >
        {text}
      </span>
    );
  };

  const line = (words: string[]) =>
    words.map((w, j) => (
      <Fragment key={j}>
        {j > 0 ? " " : ""}
        {word(w)}
      </Fragment>
    ));

  return (
    <section
      ref={rootRef}
      className={`${styles.section} ${intro ? styles.intro : ""} ${hidden ? styles.hidden : ""} ${last ? styles.last : ""}`}
    >
      <Tag className={styles.headline}>
        <span className={`trim sans ${styles.line1}`}>
          {line(line1)}
        </span>
        <span className={`trim serif ${styles.line2}`}>
          {line(line2)}
        </span>
      </Tag>

      <div data-detail className={styles.detail}>
        <p className={styles.paragraph}>{paragraph}</p>
        {buttonLabel ? (
          <a
            href={buttonHref ?? "#projects"}
            data-cursor-label="Enter"
            className={styles.button}
          >
            {buttonLabel}
          </a>
        ) : null}
      </div>
    </section>
  );
}
