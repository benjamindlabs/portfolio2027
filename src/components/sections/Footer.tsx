import { SITE } from "../../content/portfolio";
import styles from "./Footer.module.css";

export default function Footer() {
  return (
    <footer className={styles.root}>
      <div className={styles.row}>
        <span className={styles.item}>© 2026 {SITE.fullName}</span>
        <span className={styles.item}>Benin City, Nigeria</span>
        <a href="#top" className={styles.top}>
          Back to top
          <svg viewBox="0 0 24 24" className={styles.arrow} aria-hidden="true">
            <path
              d="M12 19V5m0 0l-6 6m6-6l6 6"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            />
          </svg>
        </a>
      </div>
    </footer>
  );
}
