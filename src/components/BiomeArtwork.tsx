import React, { useEffect, useRef } from 'react';
import { THEME_PALETTES } from '../data/games';
import { GameTheme } from '../types/game';

interface BiomeArtworkProps {
  theme: GameTheme;
  coverImage?: string;
  title: string;
}

export const BiomeArtwork: React.FC<BiomeArtworkProps> = ({ theme, coverImage, title }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (coverImage) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = 480;
    const h = 270;
    canvas.width = w;
    canvas.height = h;

    let raf = 0;
    const reduceMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const drawBlock = (
      x: number,
      y: number,
      bw: number,
      bh: number,
      top: string,
      side: string,
    ) => {
      ctx.fillStyle = side;
      ctx.fillRect(Math.round(x), Math.round(y), Math.round(bw), Math.round(bh));
      ctx.fillStyle = top;
      ctx.fillRect(Math.round(x), Math.round(y), Math.round(bw), Math.max(3, Math.round(bh * 0.28)));
    };

    const renderFrame = (timeMs: number) => {
      const t = reduceMotion ? 0 : timeMs * 0.001;
      ctx.clearRect(0, 0, w, h);

      if (theme === 'forest') {
        const sky = ctx.createLinearGradient(0, 0, 0, h);
        sky.addColorStop(0, '#0a1813');
        sky.addColorStop(0.6, '#123125');
        sky.addColorStop(1, '#09110d');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, w, h);

        // Distant mountain voxel ridge
        for (let i = 0; i < 16; i++) {
          const mh = 34 + ((i * 29) % 44);
          drawBlock(i * 32, 130 - mh, 32, mh + 50, '#1e4234', '#132a21');
        }

        // River rapids across foreground
        drawBlock(0, 198, w, 72, '#1d6fa5', '#0f4c75');
        for (let i = 0; i < 10; i++) {
          const lx = ((i * 68 + t * 52) % (w + 60)) - 30;
          drawBlock(lx, 212 + (i % 2) * 14, 34, 12, '#92542b', '#6b3b1c');
          ctx.fillStyle = 'rgba(224,242,254,0.45)';
          ctx.fillRect(Math.round(lx - 10), 216 + (i % 2) * 14, 8, 3);
        }

        // Towering blocky pines
        const treeXs = [36, 98, 165, 232, 304, 366, 424];
        treeXs.forEach((tx, idx) => {
          const sway = Math.sin(t * 1.4 + idx) * 2.2;
          const baseH = 112 + (idx % 3) * 18;
          drawBlock(tx + 12, 198 - baseH * 0.35, 14, baseH * 0.35, '#784421', '#542e15');
          drawBlock(tx - 10 + sway * 0.4, 152 - (idx % 2) * 10, 58, 22, '#22c55e', '#15803d');
          drawBlock(tx - 2 + sway * 0.7, 132 - (idx % 2) * 10, 42, 22, '#34d399', '#16a34a');
          drawBlock(tx + 6 + sway, 114 - (idx % 2) * 10, 26, 20, '#6ee7b7', '#22c55e');
        });
      } else if (theme === 'ocean') {
        const sky = ctx.createLinearGradient(0, 0, 0, h);
        sky.addColorStop(0, '#061524');
        sky.addColorStop(0.55, '#0b2d47');
        sky.addColorStop(1, '#052236');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, w, h);

        // Glowing sun disc
        drawBlock(370, 32, 46, 46, '#fde68a', '#f59e0b');

        // Subsurface coral reef blocks
        for (let i = 0; i < 12; i++) {
          const cx = i * 42;
          const ch = 16 + ((i * 19) % 24);
          const color = i % 3 === 0 ? '#f472b6' : i % 3 === 1 ? '#fb7185' : '#34d399';
          drawBlock(cx, 254 - ch, 24, ch + 16, color, '#1e293b');
        }

        // Layered animated blocky ocean swells
        for (let row = 0; row < 3; row++) {
          const yBase = 138 + row * 28;
          for (let x = -20; x < w + 20; x += 28) {
            const wy = yBase + Math.sin(t * 2.1 + x * 0.03 + row) * 6;
            drawBlock(
              x,
              wy,
              30,
              46,
              row === 0 ? '#38bdf8' : row === 1 ? '#0ea5e9' : '#0284c7',
              row === 0 ? '#0369a1' : '#075985',
            );
          }
        }

        // Oak Salvage Skiff + Floating buoy
        const boatY = 148 + Math.sin(t * 2.5) * 5;
        drawBlock(186, boatY, 92, 22, '#d97706', '#92400e');
        drawBlock(218, boatY - 24, 24, 24, '#e4e4e7', '#71717a');
        drawBlock(242, boatY - 34, 8, 18, '#38bdf8', '#0284c7');
        drawBlock(95, 168 + Math.cos(t * 2.2) * 4, 18, 18, '#fbbf24', '#b45309');
      } else if (theme === 'farmland') {
        const sky = ctx.createLinearGradient(0, 0, 0, h);
        sky.addColorStop(0, '#171108');
        sky.addColorStop(0.55, '#3b240b');
        sky.addColorStop(1, '#120d07');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, w, h);

        // Harvest sun + Barn & Silo
        drawBlock(64, 38, 44, 44, '#fef08a', '#f59e0b');
        drawBlock(352, 92, 54, 72, '#ef4444', '#991b1b');
        drawBlock(346, 78, 66, 16, '#71717a', '#3f3f46');
        drawBlock(412, 66, 26, 98, '#e4e4e7', '#a1a1aa');

        // Furrowed soil floor
        drawBlock(0, 164, w, 106, '#57361a', '#36200e');

        // Swaying voxel corn rows
        for (let row = 0; row < 2; row++) {
          const baseY = 176 + row * 46;
          for (let x = 18; x < w - 18; x += 26) {
            const sway = Math.sin(t * 2.4 + x * 0.05 + row) * 3;
            drawBlock(x + sway * 0.5, baseY - 32, 10, 38, '#4ade80', '#16a34a');
            drawBlock(x + 1 + sway, baseY - 46, 8, 18, '#fde047', '#eab308');
          }
        }
      } else {
        const pal = THEME_PALETTES[theme];
        const bg = ctx.createLinearGradient(0, 0, w, h);
        bg.addColorStop(0, '#090b12');
        bg.addColorStop(1, '#131722');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        for (let i = 0; i < 14; i++) {
          const x = i * 36;
          const lift = Math.sin(t * 2 + i * 0.7) * 8;
          const bh = 55 + ((i * 37) % 75);
          drawBlock(x, h - bh + lift, 28, bh + 20, pal.accentHex, '#1f2937');
        }
      }

      if (!reduceMotion) {
        raf = requestAnimationFrame(renderFrame);
      }
    };

    raf = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(raf);
  }, [theme, coverImage]);

  if (coverImage) {
    return (
      <div className="relative h-full w-full overflow-hidden bg-zinc-900">
        <img
          src={coverImage}
          alt={`${title} world cover`}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0b0d13] via-transparent to-black/20" />
      </div>
    );
  }

  return (
    <div className="relative h-full w-full overflow-hidden bg-zinc-950">
      <canvas
        ref={canvasRef}
        aria-label={`${title} animated blocky world preview`}
        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0b0d13] via-transparent to-transparent" />
    </div>
  );
};
