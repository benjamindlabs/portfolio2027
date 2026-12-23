import type { CSSProperties } from "react";
import { SKILL_GROUPS } from "../../content/portfolio";
import Reveal from "../Reveal";
import SectionHeadline from "../SectionHeadline";
import sh from "./Section.module.css";
import styles from "./Skills.module.css";

/* 12 distinct glow colors — cycles across every chip in the section */
const GLOW_COLORS = [
  "#61a6f6", // ice blue
  "#a78bfa", // violet
  "#34d399", // emerald
  "#f472b6", // pink
  "#fb923c", // orange
  "#facc15", // yellow
  "#22d3ee", // cyan
  "#f87171", // red
  "#a3e635", // lime
  "#e879f9", // fuchsia
  "#2dd4bf", // teal
  "#818cf8", // indigo
];

export default function Skills() {
  let chipIndex = 0;

  return (
    <section id="skills" className={`${sh.section} ${sh.stage} ${sh.hairlineTop}`}>
      <div className={sh.inner}>
        <SectionHeadline
          line1={["The", "tools"]}
          line2={["I", "build", "with."]}
        />

        <div className={styles.groupsWrap}>
          <Reveal>
            <div className={styles.groups}>
              {SKILL_GROUPS.map((g) => (
                <div key={g.name} className={styles.group}>
                  <span className={styles.groupName}>{g.name}</span>
                  <div className={styles.groupChips}>
                    {g.skills.map((s) => {
                      const color = GLOW_COLORS[chipIndex % GLOW_COLORS.length];
                      chipIndex++;
                      return (
                        <span
                          key={s}
                          className={styles.chip}
                          style={{ "--glow": color } as CSSProperties}
                        >
                          {s}
                        </span>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
