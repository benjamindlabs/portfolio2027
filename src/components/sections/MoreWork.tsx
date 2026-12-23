import { MORE_WORK } from "../../content/portfolio";
import { findImage } from "../../lib/useAssets";
import Reveal from "../Reveal";
import styles from "./MoreWork.module.css";

function initials(title: string) {
  const words = title.replace(/[^a-zA-Z0-9 ]/g, "").split(" ");
  if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
  return title.slice(0, 2).toUpperCase();
}

/** Six compact cards with image thumbnail, description, chips and link buttons. */
export default function MoreWork() {
  return (
    <div className={styles.root}>
      <div className={styles.subHead}>
        <span className={styles.subLabel}>More work</span>
        <span className={styles.hairline} aria-hidden="true" />
      </div>

      <Reveal>
        <div className={styles.grid}>
          {MORE_WORK.map((p) => {
            const imgUrl = findImage(`projects/${p.slug}`);
            return (
              <article key={p.slug} className={styles.card}>
                {/* image thumbnail */}
                <div className={styles.thumb}>
                  {imgUrl ? (
                    <img
                      src={imgUrl}
                      alt={`${p.title} screenshot`}
                      loading="lazy"
                      decoding="async"
                      className={styles.thumbImg}
                    />
                  ) : (
                    <div className={styles.thumbPlaceholder} role="img" aria-label={`${p.title} screenshot`}>
                      <span className={styles.thumbMonogram}>{initials(p.title)}</span>
                    </div>
                  )}
                </div>

                {/* card body */}
                <div className={styles.body}>
                  <div className={styles.metaRow}>
                    <span className={styles.status}>{p.status}</span>
                    <span className={styles.period}>{p.period}</span>
                  </div>
                  <h3 className={styles.title}>{p.title}</h3>
                  <p className={styles.summary}>{p.summary}</p>
                  <div className={styles.chips}>
                    {p.stack.slice(0, 4).map((s) => (
                      <span key={s} className={styles.chip}>{s}</span>
                    ))}
                  </div>

                  {/* link buttons — only rendered when URLs exist */}
                  {p.liveUrl || p.codeUrl ? (
                    <div className={styles.links}>
                      {p.liveUrl ? (
                        <a
                          href={p.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          data-cursor-label="Open"
                          className={styles.btnIce}
                        >
                          Live demo
                        </a>
                      ) : null}
                      {p.codeUrl ? (
                        <a
                          href={p.codeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={styles.btnGlass}
                        >
                          View code
                        </a>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      </Reveal>
    </div>
  );
}
