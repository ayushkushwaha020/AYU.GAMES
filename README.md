# RIFT — Blocky Browser Worlds

> **Three worlds. Your next adventure.** Good things come in blocks. Chop timber, clean the tides, or bring in the harvest — directly in your browser.

## Live Games Featured
1. **FOREST / LUMBERJACK — Timberfall:** https://timberfall.onrender.com/ ([Source](https://github.com/ayushkushwaha020/Timberfall))
2. **OCEAN / CLEANUP — Tide & Salvage:** https://tide-and-salvage.onrender.com/ ([Source](https://github.com/ayushkushwaha020/Tide-and-salvage))
3. **FARMLAND / SIMULATOR — Crop Harvester Simulator (`Every Last Grain`):** https://crop-harvester-simulator.onrender.com/ ([Source](https://github.com/ayushkushwaha020/CROP-harvester-simulator))

## Features
- **Interactive Physics Lanyard Studio Pass (`LanyardPass.tsx`):** Grab, drag, throw, swing, tilt, and double-click to flip the braided **RIFT** access pass in the hero section.
- **Animated Blocky Biome Previews (`BiomeArtwork.tsx`):** Procedural animated HTML5 Canvas dioramas (`forest`, `ocean`, `farmland`, `volcanic`, `cyber`, `alpine`) or uploaded custom artwork for every game card.
- **Built-in Post Game Studio (`PostGameModal.tsx`):**
  - Click **+ POST GAME** in the header or grid to add, edit, or remove worlds immediately in the browser (`localStorage`).
  - Upload thumbnail art (auto-compressed cleanly) or link external cover art.
  - Export updated `src/data/games.ts` or `rift-games.json` with one click to commit & publish globally via GitHub + Render.
- **SEO & Render Static Blueprint Ready:** Configured with Open Graph tags, Twitter Card, JSON-LD `CollectionPage` + `VideoGame` schema, `robots.txt`, and `render.yaml` security headers.

## Local Development
```bash
npm ci
npx tsc -b
npm run dev -- --port 5173
```
