/**
 * SkillsMarquee — the two rows of scrolling skill pills.
 *
 * Used by both SkillsDock (inside the cave) and was formerly used by
 * the Skills section below the cave.
 *
 * Props:
 *   row1 / row2  — arrays of skill name strings
 *   seconds      — base animation duration (row 2 uses × 1.15, reversed)
 *   pillClass    — CSS module class applied to each pill element
 *   dotClass     — CSS module class applied to the ice dot inside each pill
 *   rowClass     — base CSS module class for each row track
 *   reverseClass — extra class added to row 2 for the reverse direction
 *   reduced      — when true, renders static (no duplicate items, no animation)
 */

export interface SkillsMarqueeClasses {
  pillClass: string;
  dotClass: string;
  rowClass: string;
  reverseClass: string;
}

interface SkillsMarqueeProps {
  row1: string[];
  row2: string[];
  seconds: number;
  classes: SkillsMarqueeClasses;
  reduced: boolean;
}

function Pill({
  name,
  pillClass,
  dotClass,
}: {
  name: string;
  pillClass: string;
  dotClass: string;
}) {
  return (
    <span className={pillClass}>
      {name}
      <i className={dotClass} aria-hidden="true" />
    </span>
  );
}

export default function SkillsMarquee({
  row1,
  row2,
  seconds,
  classes,
  reduced,
}: SkillsMarqueeProps) {
  /* Duplicate items for seamless loop; under reduced motion use originals */
  const d1 = reduced ? row1 : [...row1, ...row1];
  const d2 = reduced ? row2 : [...row2, ...row2];

  return (
    <>
      <div
        className={classes.rowClass}
        style={{ animationDuration: `${seconds}s` }}
      >
        {d1.map((s, i) => (
          <Pill
            key={`r1-${s}-${i}`}
            name={s}
            pillClass={classes.pillClass}
            dotClass={classes.dotClass}
          />
        ))}
      </div>
      <div
        className={`${classes.rowClass} ${classes.reverseClass}`}
        style={{ animationDuration: `${seconds * 1.15}s` }}
      >
        {d2.map((s, i) => (
          <Pill
            key={`r2-${s}-${i}`}
            name={s}
            pillClass={classes.pillClass}
            dotClass={classes.dotClass}
          />
        ))}
      </div>
    </>
  );
}
