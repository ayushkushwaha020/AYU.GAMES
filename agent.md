# Repository Agent Ledger — RIFT (`rift-worlds`)

> Single-file orientation ledger for any AI agent or developer working on this repository.

## 1. Repository & Contact Metadata
- **Project Name:** RIFT — Blocky Browser Worlds & Game Showcase Portal
- **GitHub Repository:** `https://github.com/ayushkushwaha020/AYU.GAMES`
- **Remote (`origin`):** `https://github.com/ayushkushwaha020/AYU.GAMES.git`
- **Active Branch:** `main`
- **Owner / Maintainer Contact:** `Ayush Kushwaha <ayushkush880@gmail.com>`
- **Local Workspace Path:** `F:\anti gravity\rift`
- **Initial Creation Date:** `2026-12-05`

---

## 2. Commit History & Count
- **Total Commits:** `3`
- **Recorded History:**
  1. `83f...` (`feat: initialize RIFT blocky browser worlds portal with Lanyard pass and game publisher`) | `2026-12-05` | `Ayush Kushwaha <ayushkush880@gmail.com>` | Initial build of the dark-mode **RIFT** showcase, interactive spring-physics **RIFT Studio Lanyard Pass**, animated blocky Canvas biomes for **Timberfall**, **Tide & Salvage**, and **Crop Harvester Simulator**, and the **Post Game** modal.
  2. `e6705ae` (`feat: add HexaBastion & Deep Vein, background prewarm, and Studio Trophy telemetry`) | `2026-12-07` | `Ayush Kushwaha <ayushkush880@gmail.com>` | Added **HexaBastion** and **Deep Vein** (`5` built-in worlds), `<link rel="preconnect">` + silent background dyno warmup & prefetch (`src/utils/prewarmWorlds.ts`), plus cross-game **RIFT Studio Badges** and personal best speedrun telemetry.
  3. `HEAD` (`fix: update HexaBastion live Render URL to scaffold-hexabastion.onrender.com`) | `2026-12-07` | `Ayush Kushwaha <ayushkush880@gmail.com>` | Pointed **HexaBastion** links and prewarm/preconnect hints to `https://scaffold-hexabastion.onrender.com/`.

---

## 3. Commands Used
```bash
npm install
npx tsc -b
npm run dev -- --port 5173
npm run build
```

---

## 4. Render Deployment Configuration
- **Blueprint:** `render.yaml` (`static` site named `rift-worlds`, `npm ci && npm run build`, publish `dist`, SPA rewrite + `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, `Content-Security-Policy`, `Strict-Transport-Security`, and immutable `/assets/*` caching headers).

---

## 5. Architecture & File Map
- `index.html`, `public/favicon.svg`, `public/og-image.svg`, `public/robots.txt` — SEO metadata, Open Graph + Twitter cards, JSON-LD `CollectionPage` + `VideoGame` schema, SVG icons/banner, and `<noscript>` directory.
- `src/types/game.ts` — `GameTheme`, `GameStatus`, `GameEntry`, and `ThemePalette` contracts.
- `src/data/games.ts` — `THEME_PALETTES` (`forest`, `ocean`, `farmland`, `volcanic`, `cyber`, `alpine`) and preloaded `DEFAULT_GAMES` (`Timberfall`, `Tide & Salvage`, `Crop Harvester Simulator`, `HexaBastion`, `Deep Vein`).
- `src/utils/prewarmWorlds.ts` — Non-blocking background preconnect/prefetch/no-cors warm-up pings (`prewarmWorlds`) for all 5 Render worlds plus cross-game achievement & speedrun telemetry reader (`loadRiftTelemetry`).
- `src/utils/catalogStorage.ts` — URL/image sanitization (`sanitizeHttpUrl`, `sanitizeCoverUrl`), client-side canvas cover compression (`compressCoverImage`), `localStorage` catalog persistence (`rift_games_catalog_v1`), JSON import/export, and `src/data/games.ts` code snippet generator (`buildGamesTsSnippet`).
- `src/components/LanyardPass.tsx` — Spring-damper pendulum physics Lanyard Studio Pass with pointer drag/throw inertia, dynamic SVG braided strap, holographic sheen, and double-sided 3D flip.
- `src/components/BiomeArtwork.tsx` — Animated 2D voxel diorama canvas renderer (or sanitized custom cover art).
- `src/components/GameCard.tsx` — Showcase card with live status/index chips, highlights pills, `PLAY NOW` launcher, optional GitHub source link, and inline edit/delete controls.
- `src/components/PostGameModal.tsx` — Dual-tab Game Publisher & `src/data/games.ts` / JSON Sync studio with live card preview.
- `src/App.tsx` — Sticky navbar, RIFT hero, curiosity band, `#games` filter/search grid, closing banner, and footer.
