import MediaSlot from "../MediaSlot";
import Reveal from "../Reveal";
import SectionHeadline from "../SectionHeadline";
import { findCv } from "../../lib/useAssets";
import { ABOUT_PARAGRAPHS, SITE } from "../../content/portfolio";
import sh from "./Section.module.css";
import styles from "./About.module.css";

const FACTS = [
  { value: "3+", label: "Years building" },
  { value: "Solo", label: "End-to-end delivery" },
  { value: "Remote", label: "Worldwide availability" },
] as const;

export default function About() {
  const cv = findCv();

  return (
    <section id="about" className={`${sh.section} ${styles.section}`}>
      <div className={sh.inner}>
        <SectionHeadline
          line1={["Built", "solo."]}
          line2={["End", "to", "end."]}
        />

        <Reveal>
          <div className={styles.grid}>
            {/* portrait */}
            <div className={styles.portraitCol}>
              <div className={styles.portraitWrap}>
                <MediaSlot
                  imageKey="portrait"
                  alt={`Portrait of ${SITE.fullName}`}
                  initials="IB"
                  ratio="4 / 5"
                  variant="portrait"
                />
                <div className={styles.caption}>Benin City, Nigeria</div>
              </div>
            </div>

            {/* copy */}
            <div className={styles.copy}>
              {ABOUT_PARAGRAPHS.map((p, i) => (
                <p key={i} className={styles.paragraph}>
                  {p}
                </p>
              ))}

              {/* fact tiles */}
              <div className={styles.facts}>
                {FACTS.map((f) => (
                  <div key={f.label} className={styles.tile}>
                    <span className={`trim serif ${styles.tileValue}`}>
                      {f.value}
                    </span>
                    <span className={styles.tileLabel}>{f.label}</span>
                  </div>
                ))}
              </div>

              {/* buttons */}
              <div className={styles.buttons}>
                <a href="#contact" className={styles.btnIce}>
                  Get in touch
                </a>
                {cv ? (
                  <a
                    href={cv}
                    download="Iboi-Benjamin-CV.pdf"
                    className={styles.btnGlass}
                  >
                    Download CV
                  </a>
                ) : null}
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
