import { useEffect, useRef, type RefObject } from "react";
import { SITE } from "../content/portfolio";
import styles from "./MenuOverlay.module.css";

interface MenuOverlayProps {
  open: boolean;
  onClose: () => void;
  returnFocusRef: RefObject<HTMLButtonElement | null>;
}

const LINKS = [
  { label: "About", href: "#about", num: "01" },
  { label: "Projects", href: "#projects", num: "02" },
  { label: "Skills", href: "#skills", num: "03" },
  { label: "Contact", href: "#contact", num: "04" },
] as const;

/** Full-screen glass menu. Escape closes; focus moves in and returns. */
export default function MenuOverlay({
  open,
  onClose,
  returnFocusRef,
}: MenuOverlayProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  /* scroll lock + focus + Escape */
  useEffect(() => {
    if (!open) return;
    const html = document.documentElement;
    const hadOverflow = html.style.overflow;
    html.style.overflow = "hidden";

    const first = panelRef.current?.querySelector<HTMLElement>("a, button");
    first?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      html.style.overflow = hadOverflow;
      window.removeEventListener("keydown", onKey);
      returnFocusRef.current?.focus();
    };
  }, [open, onClose, returnFocusRef]);

  return (
    <div
      ref={panelRef}
      className={`${styles.root} ${open ? styles.open : ""}`}
      aria-hidden={!open}
      inert={!open}
    >
      <nav aria-label="Menu" className={styles.nav}>
        {LINKS.map(({ label, href, num }) => (
          <a key={href} href={href} className={styles.link} onClick={onClose}>
            <span className={styles.num}>{num}</span>
            <span className={styles.label}>{label}</span>
          </a>
        ))}
      </nav>

      <div className={styles.meta}>
        <a href={`mailto:${SITE.email}`} className={styles.email}>
          {SITE.email}
        </a>
        <div className={styles.socials}>
          {SITE.socials
            .filter((s) => s.url)
            .map((s) => (
              <a
                key={s.label}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.social}
              >
                {s.label}
              </a>
            ))}
        </div>
      </div>
    </div>
  );
}
