/* ────────────────────────────────────────────────────────────────────────────
   Build-time asset discovery. The owner drops files into src/images and
   src/files; Vite's import.meta.glob picks them up with no code edits.
   ──────────────────────────────────────────────────────────────────────────── */

const imgs = import.meta.glob(
  "../images/**/*.{webp,jpg,jpeg,png,avif}",
  { eager: true, query: "?url", import: "default" },
) as Record<string, string>;

const files = import.meta.glob("../files/*.pdf", {
  eager: true,
  query: "?url",
  import: "default",
}) as Record<string, string>;

const imageIndex: Record<string, string> = {};
for (const [path, url] of Object.entries(imgs)) {
  const key = path
    .replace(/^\.\.\/images\//, "")
    .replace(/\.(webp|jpe?g|png|avif)$/i, "");
  imageIndex[key] = url;
}

/** findImage("portrait") → ../images/portrait.<ext>; findImage("projects/phomax") → ../images/projects/phomax.<ext> */
export function findImage(key: string): string | undefined {
  return imageIndex[key];
}

/** The first PDF in src/files, or undefined. */
export function findCv(): string | undefined {
  const first = Object.values(files)[0];
  return first;
}
