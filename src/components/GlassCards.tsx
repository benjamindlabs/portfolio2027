import type { RefObject } from "react";
import styles from "./GlassCards.module.css";

interface GlassCardsProps {
  rootRef?: RefObject<HTMLDivElement | null>;
}

/** The two frosted-glass cards over the ice mark (final screens). */
export default function GlassCards({ rootRef }: GlassCardsProps) {
  return (
    <div ref={rootRef} className={styles.root}>
      <article className={`${styles.card} ${styles.cardA}`}>
        <canvas data-blur="24" className={styles.glassCanvas} />
        <div className={styles.textBox}>
          <h3 className={styles.title}>Full-stack</h3>
          <p className={styles.text}>
            Next.js, Supabase, payments and role-based access, built end to
            end.
          </p>
        </div>
      </article>

      <article className={`${styles.card} ${styles.cardB}`}>
        <canvas data-blur="24" className={styles.glassCanvas} />
        <div className={styles.textBox}>
          <h3 className={styles.title}>AI engineering</h3>
          <p className={styles.text}>
            LLM integrations, voice agents and AI-powered CRM features built
            into real products.
          </p>
        </div>
      </article>
    </div>
  );
}
