import { Fragment, type CSSProperties } from "react";
import { useReveal } from "../lib/useReveal";
import styles from "./SectionHeadline.module.css";

interface SectionHeadlineProps {
  line1: string[];
  line2: string[];
}

/**
 * Two-line section headline (line 1 sans, line 2 serif italic) that
 * reveals word by word on scroll-in, like the cave's mid block.
 */
export default function SectionHeadline({
  line1,
  line2,
}: SectionHeadlineProps) {
  const ref = useReveal<HTMLHeadingElement>();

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
    <h2 ref={ref} className={styles.headline}>
      <span className={`trim sans ${styles.line1}`}>{line(line1)}</span>
      <span className={`trim serif ${styles.line2}`}>{line(line2)}</span>
    </h2>
  );
}
