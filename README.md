# MyQuote

A calm, light-mode, mobile-first Hindi quote card maker with curated photography, Devanagari typography, local-only privacy, and one-tap PNG export (`1080×1080` and `1080×1350`).

No accounts, no watermarks, and no server uploads—everything runs directly in the browser and stays on the device.

## Features

- **4-tab workflow:** **Write**, **Background**, **Style**, and **Share** keep creation focused from draft to export.
- **53 curated backgrounds + photo upload:**
  - **27 real photographs** sourced from Pexels across `Nature`, `Sky`, `Devotional`, and `Paper` (cropped to `1080×1350`).
  - **26 procedural themes** including devotional accents, paper textures, solids, soft gradients (`Colors`), and ruled/grid `Diary` pages.
  - **Local photo upload** stored privately on-device via IndexedDB.
- **6 Devanagari fonts:** `Noto Serif Devanagari` (*Serif*), `Noto Sans Devanagari` (*Sans*), `Tiro Devanagari Hindi` (*Classic*), `Kalam` (*Hand*), `Rozha One` (*Bold*), and `Yatra One` (*Folk*), paired with 7 text colors, horizontal/vertical alignment, manual size adjustment, and a background shade slider for crisp contrast.
- **Smart auto-fit typography:** Automatically sizes and wraps Hindi text to fit the canvas using Devanagari-aware grapheme segmentation and generous line heights so matras stay unclipped.
- **One-tap Share & Download PNG:** Export sharp PNGs at **Square 1:1** (`1080×1080`) or **Portrait 4:5** (`1080×1350`), use native sharing on supported mobile browsers, copy quote text, or start a new quote.
- **On-device Signature & Saved Quotes:** Configure a default signature in **Settings** and save up to 30 quote drafts locally (`localStorage` + `IndexedDB`) for quick reuse.
- **Installable PWA:** Works offline after first load with cached app assets, fonts, and viewed backgrounds.

## Local Development

Requires Node.js 20+ and npm.

```bash
npm install
npm run dev
```

Available scripts:

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Type-check (`tsc -b`) and build the production bundle into `dist/` |
| `npm run lint` | Run `oxlint` checks |
| `npm run preview` | Preview the production build locally |

## Deployment

MyQuote is a static site and can be hosted for free on **GitHub Pages** or **Cloudflare Pages**.

- **Build command:** `npm run build`
- **Output directory:** `dist`

### Cloudflare Pages

Connect the repository, set the build command to `npm run build` and the output directory to `dist`, and deploy. Because Cloudflare Pages serves from the root path (`/`), no extra path configuration is needed.

### GitHub Pages

- **Root / custom domain:** Deploy `dist/` directly as-is.
- **Repository subpath (e.g. `https://<username>.github.io/MyQuotes/`):** Set `base: '/MyQuotes/'` in [`vite.config.ts`](./vite.config.ts) before running `npm run build`, and update root-relative paths (`/icons/...`, `/backgrounds/...`, and the PWA manifest `start_url` / `scope`) to match the subpath.

## Installing on a Phone

MyQuote can be installed as a standalone app directly from the browser:

- **Android (Chrome):** Open the deployed URL, tap the menu (`⋮`), and choose **Add to Home screen** or **Install app**.
- **iPhone (Safari):** Open the deployed URL, tap the **Share** button, and choose **Add to Home Screen**.

## Credits

All curated background photographs are free-license images from Pexels—no AI-generated imagery is used. See [`CREDITS.md`](./CREDITS.md) for full photographer attributions and source links.

## Tech Stack

- **React 19** + **TypeScript**
- **Vite 8**
- **Tailwind CSS v4**
- **shadcn/ui** (Radix UI primitives + Lucide icons)
- **vite-plugin-pwa** (Workbox service worker & web app manifest)
- **Oxlint**
