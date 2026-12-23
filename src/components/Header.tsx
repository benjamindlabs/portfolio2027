import { useEffect, useRef, useState, type RefObject } from "react";
import { ASSETS } from "../config";
import { SITE } from "../content/portfolio";
import MenuOverlay from "./MenuOverlay";
import styles from "./Header.module.css";

interface HeaderProps {
  revealed: boolean;
  rootRef?: RefObject<HTMLElement | null>;
}

const LINKS = [
  { label: "About", href: "#about", id: "about" },
  { label: "Projects", href: "#projects", id: "projects" },
  { label: "Contact", href: "#contact", id: "contact" },
] as const;

/** Fixed header: wordmark, glass pill nav, "Let's talk", menu round button. */
export default function Header({ revealed, rootRef }: HeaderProps) {
  const [active, setActive] = useState("about");
  const [menuOpen, setMenuOpen] = useState(false);
  const roundBtnRef = useRef<HTMLButtonElement>(null);

  /* The active link follows the section in view; while the cave journey
     is on screen, "About" is active. */
  useEffect(() => {
    const onScroll = () => {
      const contact = document.getElementById("contact");
      const projects = document.getElementById("projects");
      let next = "about";
      if (contact && contact.getBoundingClientRect().top < window.innerHeight * 0.4) {
        next = "contact";
      } else if (
        projects &&
        projects.getBoundingClientRect().top < window.innerHeight * 0.4
      ) {
        next = "projects";
      }
      setActive(next);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      ref={rootRef}
      data-surface="cave"
      className={`${styles.header} ${revealed ? styles.revealed : ""}`}
    >
      {/* wordmark */}
      <a href="#top" aria-label="Iboi Benjamin" className={styles.wordmarkLink}>
        <span className={styles.wordmarkSans}>Iboi</span>
        <span className={styles.wordmarkSerif}>&nbsp;Benjamin</span>
      </a>

      <div className={styles.controls}>
        <nav aria-label="Main" className={styles.pill}>
          {/* blurred copy of the cave, behind the pill (cave surface) */}
          <canvas data-blur="16" className={styles.pillGlass} />
          {LINKS.map(({ label, href, id }) => (
            <a
              key={id}
              href={href}
              className={`${styles.link} ${active === id ? styles.active : ""}`}
            >
              {label}
            </a>
          ))}
        </nav>

        <div className={styles.menuPair}>
          <a href="#contact" className={styles.talkBtn}>
            Let&apos;s talk
          </a>
          <button
            ref={roundBtnRef}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((v) => !v)}
            className={styles.roundBtn}
          >
            <img src={ASSETS.menu} alt="" className={styles.menuIcon} />
          </button>
        </div>
      </div>

      <MenuOverlay
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        returnFocusRef={roundBtnRef}
      />
    </header>
  );
}
