import type { CSSProperties, ReactNode } from "react";
import { useReveal } from "../lib/useReveal";
import styles from "./Reveal.module.css";

interface RevealProps {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}

/** Scroll-in reveal wrapper: rises, unblurs, children staggered. */
export default function Reveal({ children, className, style }: RevealProps) {
  const ref = useReveal<HTMLDivElement>();
  return (
    <div
      ref={ref}
      className={`${styles.reveal} ${className ?? ""}`}
      style={style}
    >
      {children}
    </div>
  );
}
