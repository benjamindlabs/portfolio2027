# How to add your content

Nothing in the code needs to change. Drop files into the folders and the
site picks them up (hot reload in dev, no 404s, no placeholders).

## Images

| Image | File name | Recommended size |
|---|---|---|
| Your portrait | `src/images/portrait.webp` | 4:5, about 1200 × 1500 |
| Project screenshots | `src/images/projects/<slug>.webp` | 16:10, about 1600 × 1000 |

Any of `webp`, `jpg`, `jpeg`, `png`, `avif` works. The slugs:

**Featured (slider):** `phomax`, `autovision`, `aximind`, `mind-fitness`,
`ai-receptionist`, `blaze-autos`, `walkin-and-dine`, `c3os`

**More work (no images used — cards are text only)**

Until an image exists, the site shows a generated placeholder with the
project initials and "Screenshot coming soon".

## CV

Put your CV at `src/files/cv.pdf`. The "Download CV" button appears
automatically (it is hidden until the file exists) and downloads it as
`Iboi-Benjamin-CV.pdf`.

## Links

All in `src/content/portfolio.ts`:

- `liveUrl` and `codeUrl` per project (empty = the button is hidden)
- `SITE.socials` (GitHub and LinkedIn are currently empty)
- Any future contact details

## Contact form

Either use the mailto fallback (default, no setup), or get a free access
key at [web3forms.com](https://web3forms.com) and put it in `.env`:

```
VITE_WEB3FORMS_KEY=your-key
```

## Name order

If you want a different display order than "Iboi Benjamin", change three
things: `SITE.name` in `src/content/portfolio.ts`, the header wordmark in
`src/components/Header.tsx`, and the `<title>` in `index.html`.
