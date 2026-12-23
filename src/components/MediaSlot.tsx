import { findImage } from "../lib/useAssets";
import styles from "./MediaSlot.module.css";

interface MediaSlotProps {
  /** image key, e.g. "portrait" or "projects/phomax" */
  imageKey: string;
  alt: string;
  /** caption under the placeholder, e.g. "Screenshot coming soon" */
  label?: string;
  /** shown centred on the placeholder, e.g. "IB" or the project initials */
  initials: string;
  /** CSS aspect-ratio value, e.g. "4 / 5" */
  ratio?: string;
  variant?: "screen" | "portrait";
}

/**
 * An image, or a generated placeholder when the owner hasn't dropped the
 * image in yet. Never renders a broken <img>.
 */
export default function MediaSlot({
  imageKey,
  alt,
  label,
  initials,
  ratio,
  variant = "screen",
}: MediaSlotProps) {
  const url = findImage(imageKey);

  if (url) {
    return (
      <div
        className={`${styles.slot} ${styles[variant]}`}
        style={ratio ? { aspectRatio: ratio } : undefined}
      >
        <img
          src={url}
          alt={alt}
          loading="lazy"
          decoding="async"
          className={styles.img}
        />
      </div>
    );
  }

  const caption =
    label ?? (variant === "portrait" ? "Portrait coming soon" : "Screenshot coming soon");

  return (
    <div
      className={`${styles.slot} ${styles[variant]} ${styles.placeholder}`}
      style={ratio ? { aspectRatio: ratio } : undefined}
      role="img"
      aria-label={alt}
    >
      <span className={styles.monogram} aria-hidden="true">
        {initials}
      </span>
      <span className={styles.caption}>{caption}</span>
    </div>
  );
}
