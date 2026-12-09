# Build with M.A.N — 3D Developer Portfolio

Interactive 3D developer portfolio for **Build with M.A.N**, built with React, TypeScript, Tailwind CSS, Three.js, GSAP, and Supabase.

## Features

- Interactive Three.js 3D orbital core and particle field with mouse parallax, scroll depth, and Eco/Auto/High performance modes.
- Viewport-aware playback for all five background MP4 videos (only the active section video plays at once).
- GSAP scroll transitions, 3D card tilt, desktop custom cursor, and light/dark theme switching.
- Built-in projects (`Khalid Sanitary Store`, `Inventory Management`, `Build with M.A.N`) plus dynamic projects, gallery photos, software downloads, Private Message Centre, and Owner Admin Panel powered by Supabase.
- GitHub Pages compatible relative asset paths (`base: './'`).

## Local Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
```

## Deploying to GitHub Pages

1. Upload all files from this repository to your GitHub repository (for example, `Build-with-M.A.N`).
2. In your GitHub repository settings, go to **Settings → Pages → Build and deployment → Source** and select **GitHub Actions**.
3. Push to the `main` branch. The included `.github/workflows/deploy.yml` workflow will build `dist/` and publish it automatically to GitHub Pages.

## Redesign notes

- Hero follows the "Creative Director" reference: large title left, portrait centre, serif tagline right, numbered services row. The portrait is `public/assets/aistudio/portrait-hero.jpg`; a profile photo uploaded in the Admin Panel replaces it automatically.
- Five background videos live in `public/assets/videos/` (hero, about + skills, projects, downloads + gallery, contact + admin). Only the video in view plays.
- Gallery fallbacks still look for `assets/profile-full.jpg` and `assets/workspace.jpg`; put your own files in `public/assets/` (or upload gallery photos from the Admin Panel).
- Supabase URL and publishable key are unchanged (override with `VITE_SUPABASE_URL` / `VITE_SUPABASE_PUBLISHABLE_KEY` if needed).
- `.npmrc` sets `legacy-peer-deps=true` so plain `npm install` works; `bun install` also works.
