# NAAP

A frontend-only photo and signature resizer that converts images to exact pixel dimensions and file-size (KB) limits for online forms—directly in the browser with zero uploads.

## Quick Start

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

## Deployment

Zero-config static Vite build (`dist/`). Ready to deploy directly on Vercel, Netlify, or any static host without environment variables, API keys, or backend services.

## Debug & Test Query Flags

Append query flags to the URL to test edge cases deterministically:

- `?demo=1` — Generates a synthetic `1600×1200` test image locally on a canvas, loads it automatically, and skips auto-scrolling to the result card.
- `&run=1` — Automatically triggers conversion after the demo image loads.
- `&w=<px>` / `&h=<px>` — Override target width/height (`16`–`6000`).
- `&min=<kb>` / `&max=<kb>` — Override minimum and maximum KB limits (`max >= 5`).
- `&fmt=image/jpeg|image/webp|image/png` — Override output MIME type.
- `&fit=crop|pad` — Override fit mode (`crop` or `pad`).

After each generation, `window.__naapResult` exposes `{ size, type, w, h, q, reached, verdict }` for inspection.

## Honest Limitations

- **PNG file size:** PNG is lossless, so `canvas.toBlob` ignores quality parameters. If a PNG exceeds your max KB limit, switch to JPG or WebP.
- **Minimum KB floor:** NAAP does not artificially pad files with junk bytes. Very simple or flat images (like clean signatures) may compress below your form's minimum KB even at 98% quality.
- **Browser WebP support:** Some browsers (such as older Safari builds) do not support `canvas.toBlob("image/webp")`. NAAP detects this automatically and falls back to JPG.
- **Presets are examples:** Always double-check the exact pixel and KB specifications in your official form notification.
