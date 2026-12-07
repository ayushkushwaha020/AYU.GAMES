import React, { useEffect, useRef, useState } from 'react';
import { GameEntry } from '../types/game';
import { formatGameCount } from '../utils/catalogStorage';
import { ArrowUpRight, Plus, RefreshCw, Sparkles } from 'lucide-react';

interface LanyardPassProps {
  games: GameEntry[];
  warmedCount?: number;
  badgeCount?: number;
  onPostGame: () => void;
}

interface PhysicsState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  va: number;
  dragging: boolean;
  startClientX: number;
  startClientY: number;
  originX: number;
  originY: number;
  lastClientX: number;
  lastClientY: number;
}

export const LanyardPass: React.FC<LanyardPassProps> = ({
  games,
  warmedCount = 0,
  badgeCount = 0,
  onPostGame,
}) => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const cardWrapRef = useRef<HTMLDivElement | null>(null);
  const strapPathRef = useRef<SVGPathElement | null>(null);
  const strapHighlightRef = useRef<SVGPathElement | null>(null);

  const [flipped, setFlipped] = useState(false);
  const [hoverTilt, setHoverTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 30 });

  const physicsRef = useRef<PhysicsState>({
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    angle: -2.4,
    va: 0,
    dragging: false,
    startClientX: 0,
    startClientY: 0,
    originX: 0,
    originY: 0,
    lastClientX: 0,
    lastClientY: 0,
  });

  useEffect(() => {
    let raf = 0;
    let lastTime = performance.now();
    const reduceMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const anchorX = 180;
    const anchorY = 10;
    const restTopY = 106;

    const tick = (now: number) => {
      const dt = Math.min(0.032, Math.max(0.004, (now - lastTime) / 1000));
      lastTime = now;

      const s = physicsRef.current;

      if (!s.dragging) {
        const gentleSwayX = reduceMotion ? 0 : Math.sin(now * 0.0011) * 4.2;
        const springK = 68;
        const damping = 5.6;

        const ax = (gentleSwayX - s.x) * springK - s.vx * damping;
        const ay = (0 - s.y) * (springK * 1.35) - s.vy * (damping * 1.25);

        s.vx += ax * dt;
        s.vy += ay * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;

        const targetAngle = Math.max(-24, Math.min(24, s.x * 0.16 + s.vx * 0.025));
        const aa = (targetAngle - s.angle) * 52 - s.va * 6.5;
        s.va += aa * dt;
        s.angle += s.va * dt;
      }

      if (cardWrapRef.current) {
        cardWrapRef.current.style.transform = `translate3d(${s.x.toFixed(2)}px, ${s.y.toFixed(2)}px, 0) rotate(${s.angle.toFixed(2)}deg)`;
      }

      const clipX = anchorX + s.x;
      const clipY = restTopY + s.y;
      const ctrlX = anchorX + s.x * 0.32;
      const ctrlY = (anchorY + clipY) * 0.54 + Math.abs(s.x) * 0.06;
      const pathD = `M ${anchorX} ${anchorY} Q ${ctrlX.toFixed(1)} ${ctrlY.toFixed(1)} ${clipX.toFixed(1)} ${clipY.toFixed(1)}`;

      if (strapPathRef.current) {
        strapPathRef.current.setAttribute('d', pathD);
      }
      if (strapHighlightRef.current) {
        strapHighlightRef.current.setAttribute('d', pathD);
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest('button') || target.closest('a')) return;

    e.currentTarget.setPointerCapture(e.pointerId);
    const s = physicsRef.current;
    s.dragging = true;
    s.startClientX = e.clientX;
    s.startClientY = e.clientY;
    s.lastClientX = e.clientX;
    s.lastClientY = e.clientY;
    s.originX = s.x;
    s.originY = s.y;
    s.vx = 0;
    s.vy = 0;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = physicsRef.current;
    if (s.dragging) {
      const dx = e.clientX - s.startClientX;
      const dy = e.clientY - s.startClientY;
      s.x = Math.max(-110, Math.min(110, s.originX + dx));
      s.y = Math.max(-44, Math.min(72, s.originY + dy));

      const instVx = (e.clientX - s.lastClientX) * 28;
      const instVy = (e.clientY - s.lastClientY) * 24;
      s.vx = Math.max(-520, Math.min(520, instVx));
      s.vy = Math.max(-420, Math.min(420, instVy));
      s.angle = Math.max(-22, Math.min(22, s.x * 0.17));
      s.lastClientX = e.clientX;
      s.lastClientY = e.clientY;
      return;
    }

    if (!stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setHoverTilt({
      rx: -ny * 6,
      ry: nx * 8,
      gx: 50 + nx * 35,
      gy: 45 + ny * 30,
    });
  };

  const endDrag = () => {
    physicsRef.current.dragging = false;
  };

  const nudgePass = () => {
    physicsRef.current.vx += (Math.random() > 0.5 ? 1 : -1) * 240;
    physicsRef.current.va += (Math.random() - 0.5) * 90;
    setFlipped((f) => !f);
  };

  const featured = games.slice(0, 5);

  return (
    <div
      ref={stageRef}
      className="relative mx-auto flex h-[470px] w-full max-w-[360px] select-none flex-col items-center justify-start"
    >
      {/* Anchor Grommet */}
      <div className="relative z-20 flex flex-col items-center">
        <div className="h-3.5 w-14 rounded-full border border-zinc-700/80 bg-zinc-900 shadow-inner" />
        <div className="-mt-1.5 h-3 w-3 rounded-full border border-zinc-400/70 bg-zinc-200 shadow" />
      </div>

      {/* Braided Elastic Strap SVG */}
      <svg
        viewBox="0 0 360 190"
        className="pointer-events-none absolute top-0 left-0 z-10 h-[190px] w-full overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="riftStrapGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#14161f" />
            <stop offset="50%" stopColor="#272b3a" />
            <stop offset="100%" stopColor="#14161f" />
          </linearGradient>
        </defs>
        <path
          ref={strapPathRef}
          d="M 180 10 Q 180 58 180 106"
          fill="none"
          stroke="url(#riftStrapGrad)"
          strokeWidth="28"
          strokeLinecap="butt"
        />
        <path
          ref={strapHighlightRef}
          d="M 180 10 Q 180 58 180 106"
          fill="none"
          stroke="rgba(52, 211, 153, 0.35)"
          strokeWidth="2"
          strokeDasharray="6 6"
        />
      </svg>

      {/* Physics-driven Hanging Card */}
      <div
        ref={cardWrapRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onPointerLeave={() => {
          endDrag();
          setHoverTilt({ rx: 0, ry: 0, gx: 50, gy: 30 });
        }}
        onDoubleClick={nudgePass}
        style={{ transformOrigin: '50% -18px' }}
        className="perspective-1200 relative z-20 mt-[82px] w-[304px] cursor-grab touch-none active:cursor-grabbing"
      >
        {/* Metal Clasp */}
        <div className="mx-auto flex w-14 flex-col items-center">
          <div className="h-3.5 w-11 rounded-t-md border border-zinc-500/60 bg-gradient-to-b from-zinc-300 to-zinc-500 shadow" />
          <div className="h-3 w-7 rounded-b-sm border border-t-0 border-zinc-600 bg-zinc-800" />
        </div>

        {/* 3D Flip Container */}
        <div
          style={{
            transform: `rotateX(${hoverTilt.rx}deg) rotateY(${(flipped ? 180 : 0) + hoverTilt.ry}deg)`,
          }}
          className="preserve-3d relative -mt-0.5 h-[366px] w-full transition-transform duration-500 ease-out"
        >
          {/* FRONT PASS FACE */}
          <div className="backface-hidden absolute inset-0 overflow-hidden rounded-2xl border border-zinc-700/80 bg-[#0d1017] p-5 shadow-[0_28px_70px_-15px_rgba(0,0,0,0.9)]">
            {/* Holographic Sheen */}
            <div
              className="pointer-events-none absolute inset-0 opacity-35 transition-opacity"
              style={{
                background: `radial-gradient(circle at ${hoverTilt.gx}% ${hoverTilt.gy}%, rgba(52,211,153,0.22), rgba(56,189,248,0.12) 38%, transparent 72%)`,
              }}
            />

            {/* Punch Hole */}
            <div className="mx-auto mb-3 h-2 w-10 rounded-full border border-zinc-700 bg-zinc-950" />

            {/* Top Brand Row */}
            <div className="relative flex items-center justify-between">
              <div className="flex items-center gap-2">
                <svg viewBox="0 0 28 28" className="h-6 w-6 shrink-0" aria-hidden="true">
                  <polygon points="14,3 25,9 14,15 3,9" fill="#34d399" />
                  <polygon points="3,9 14,15 14,25 3,19" fill="#38bdf8" />
                  <polygon points="25,9 25,19 14,25 14,15" fill="#fbbf24" />
                </svg>
                <span className="text-base font-black tracking-tight text-white">RIFT</span>
              </div>
              <span className="font-mono-tech inline-flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                {warmedCount >= games.length && games.length > 0
                  ? 'ALL HOT'
                  : `WARMING ${warmedCount}/${games.length}`}
              </span>
            </div>

            <div className="mt-3 border-t border-zinc-800/90 pt-3">
              <p className="font-mono-tech text-[10px] tracking-[0.2em] text-zinc-400 uppercase">
                RIFT / BLOCKY BROWSER WORLDS
              </p>
              <div className="mt-1 flex items-baseline justify-between">
                <span className="text-2xl font-extrabold tracking-tight text-white">
                  {formatGameCount(games.length)} WORLDS
                </span>
                <span className="font-mono-tech text-[11px] text-emerald-400">
                  READY TO PLAY
                </span>
              </div>
            </div>

            {/* Quick World Links inside Pass */}
            <div className="mt-2.5 space-y-1">
              {featured.map((g, idx) => (
                <a
                  key={g.id}
                  href={g.playUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between rounded-lg border border-zinc-800/90 bg-zinc-900/75 px-2.5 py-1 text-[11px] transition hover:border-zinc-600 hover:bg-zinc-800/90"
                >
                  <span className="flex items-center gap-2 font-medium text-zinc-200 group-hover:text-white">
                    <span className="font-mono-tech text-[10px] text-zinc-500">
                      0{idx + 1}
                    </span>
                    <span className="max-w-[168px] truncate">{g.title}</span>
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-zinc-500 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-emerald-400" />
                </a>
              ))}
            </div>

            {/* Footer Controls */}
            <div className="mt-4 flex items-center justify-between border-t border-zinc-800/80 pt-3">
              <span className="font-mono-tech text-[10px] text-zinc-500">
                DRAG TO SWING
              </span>
              <button
                type="button"
                onClick={nudgePass}
                className="inline-flex items-center gap-1 rounded-md border border-zinc-700/80 bg-zinc-900 px-2 py-1 text-[10px] font-semibold text-zinc-300 transition hover:border-emerald-400/60 hover:text-white"
              >
                <RefreshCw className="h-3 w-3" />
                Flip Pass
              </button>
            </div>
          </div>

          {/* BACK PASS FACE */}
          <div className="backface-hidden rotate-y-180 absolute inset-0 flex flex-col justify-between overflow-hidden rounded-2xl border border-zinc-700/80 bg-[#0b0d13] p-5 shadow-[0_28px_70px_-15px_rgba(0,0,0,0.9)]">
            <div>
              <div className="mx-auto mb-3 h-2 w-10 rounded-full border border-zinc-700 bg-zinc-950" />
              <div className="flex items-center justify-between">
                <span className="font-mono-tech text-[10px] tracking-[0.2em] text-emerald-400 uppercase">
                  CREATOR CREDENTIAL
                </span>
                <Sparkles className="h-4 w-4 text-amber-300" />
              </div>
              <h3 className="mt-2 text-lg font-extrabold leading-tight text-white">
                SMALL WORLDS. SATISFYING ADVENTURES.
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-zinc-400">
                Good things come in blocks. Launch worlds instantly in WebGL or post new
                browser adventures straight from the Studio drawer.
              </p>

              <div className="mt-4 grid grid-cols-2 gap-2">
                <div className="rounded-lg border border-zinc-800 bg-zinc-900/70 p-2">
                  <div className="font-mono-tech text-[9px] text-zinc-500">STUDIO BADGES</div>
                  <div className="mt-0.5 text-xs font-bold text-amber-300">
                    {badgeCount} UNLOCKED
                  </div>
                </div>
                <div className="rounded-lg border border-zinc-800 bg-zinc-900/70 p-2">
                  <div className="font-mono-tech text-[9px] text-zinc-500">CATALOG</div>
                  <div className="mt-0.5 text-xs font-bold text-emerald-300">
                    {formatGameCount(games.length)} ACTIVE
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-2 border-t border-zinc-800 pt-3">
              <button
                type="button"
                onClick={onPostGame}
                className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-400 px-3 py-2 text-xs font-bold text-zinc-950 transition hover:bg-emerald-300"
              >
                <Plus className="h-3.5 w-3.5" />
                Post New Game
              </button>
              <button
                type="button"
                onClick={nudgePass}
                className="flex w-full items-center justify-center gap-1 rounded-lg border border-zinc-700/80 bg-zinc-900 px-3 py-1.5 text-[11px] font-semibold text-zinc-300 transition hover:text-white"
              >
                <RefreshCw className="h-3 w-3" />
                Flip to Front
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
