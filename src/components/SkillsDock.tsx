/**
 * SkillsDock — the decorative skills marquee in the cave's final scroll slot.
 *
 * Position: absolute; left 0; right 0; bottom 28u (phone 22u).
 * Full-bleed: pills run off both screen edges; no side padding on the rows.
 * aria-hidden: the same skills are listed in the accessible Skills section below.
 *
 * Scroll state (opacity / translateY / visibility) is applied directly by the
 * App scroll loop via the rootRef. The dock uses TIMING.final and has no exit,
 * so it stays visible through the end of the scroll story.
 *
 * Animation pause: the App loop sets data-visible="true"|"false" on the root
 * element (only when the value changes). The CSS pauses the rows' animation
 * when data-visible is false, so the rows don't run while hidden.
 */

import type { RefObject } from "react";
import { MARQUEE } from "../config";
import { SKILL_GROUPS, MARQUEE_ROWS } from "../content/portfolio";
import styles from "./SkillsDock.module.css";

interface SkillsDockProps {
  /** Ref used by the App scroll loop to apply opacity / transform / visibility. */
  rootRef: RefObject<HTMLDivElement | null>;
}

/* Build the two pill arrays from the group names defined in MARQUEE_ROWS. */
function buildRows(): [string[], string[]] {
  const byName = new Map(SKILL_GROUPS.map((g) => [g.name, g.skills]));

  const flatten = (names: string[]) =>
    names.flatMap((name) => byName.get(name) ?? []);

  return [flatten(MARQUEE_ROWS[0]), flatten(MARQUEE_ROWS[1])];
}

const [row1, row2] = buildRows();

function Pill({ name }: { name: string }) {
  return (
    <span className={styles.pill}>
      {name}
      <i className={styles.pillDot} aria-hidden="true" />
    </span>
  );
}

export default function SkillsDock({ rootRef }: SkillsDockProps) {
  /* Duplicate each row for the seamless CSS loop */
  const d1 = [...row1, ...row1];
  const d2 = [...row2, ...row2];

  return (
    <div
      ref={rootRef}
      className={styles.root}
      aria-hidden="true"
      /* initial state — the scroll loop takes over immediately */
      style={{ opacity: 0, visibility: "hidden" }}
      data-visible="false"
    >
      {/* label */}
      <p className={styles.label}>Tools I build with</p>

      {/* row 1 — moves left */}
      <div className={styles.rows}>
        <div
          className={`${styles.row} ${styles.rowLeft}`}
          style={{ animationDuration: `${MARQUEE.seconds}s` }}
        >
          {d1.map((s, i) => (
            <Pill key={`r1-${s}-${i}`} name={s} />
          ))}
        </div>

        {/* row 2 — moves right */}
        <div
          className={`${styles.row} ${styles.rowRight}`}
          style={{ animationDuration: `${MARQUEE.seconds * 1.15}s` }}
        >
          {d2.map((s, i) => (
            <Pill key={`r2-${s}-${i}`} name={s} />
          ))}
        </div>
      </div>
    </div>
  );
}
