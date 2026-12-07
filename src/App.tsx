import { useEffect, useMemo, useState } from 'react';
import { GameCard } from './components/GameCard';
import { LanyardPass } from './components/LanyardPass';
import { PostGameModal } from './components/PostGameModal';
import { GameEntry } from './types/game';
import {
  formatGameCount,
  loadGamesCatalog,
  resetGamesCatalog,
  saveGamesCatalog,
} from './utils/catalogStorage';
import {
  loadRiftTelemetry,
  prewarmWorlds,
  RIFT_TELEMETRY_KEY,
  RiftGameRecord,
} from './utils/prewarmWorlds';
import {
  ArrowDown,
  Blocks,
  Gamepad2,
  Plus,
  Search,
  Settings2,
  Trophy,
  Zap,
} from 'lucide-react';

export function App() {
  const [games, setGames] = useState<GameEntry[]>(() => loadGamesCatalog());
  const [selectedBiome, setSelectedBiome] = useState<string>('ALL');
  const [query, setQuery] = useState('');
  const [manageMode, setManageMode] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingGame, setEditingGame] = useState<GameEntry | null>(null);
  const [warmedIds, setWarmedIds] = useState<string[]>([]);
  const [telemetry, setTelemetry] = useState<Record<string, RiftGameRecord>>(() =>
    loadRiftTelemetry(),
  );

  useEffect(() => {
    saveGamesCatalog(games);
  }, [games]);

  useEffect(() => {
    return prewarmWorlds(games, setWarmedIds);
  }, [games]);

  useEffect(() => {
    const refresh = () => setTelemetry(loadRiftTelemetry());
    const onStorage = (e: StorageEvent) => {
      if (!e.key || e.key === RIFT_TELEMETRY_KEY) refresh();
    };
    window.addEventListener('storage', onStorage);
    window.addEventListener('focus', refresh);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('focus', refresh);
    };
  }, []);

  const telemetryList = useMemo(() => Object.values(telemetry), [telemetry]);
  const totalBadges = useMemo(
    () => telemetryList.reduce((acc, r) => acc + (r.badges?.length || 0), 0),
    [telemetryList],
  );

  const biomeTabs = useMemo(() => {
    const unique = Array.from(new Set(games.map((g) => g.biomeTag)));
    return ['ALL', ...unique];
  }, [games]);

  const filteredGames = useMemo(() => {
    const q = query.trim().toLowerCase();
    return games.filter((g) => {
      if (selectedBiome !== 'ALL' && g.biomeTag !== selectedBiome) return false;
      if (!q) return true;
      return (
        g.title.toLowerCase().includes(q) ||
        g.categoryLabel.toLowerCase().includes(q) ||
        g.description.toLowerCase().includes(q)
      );
    });
  }, [games, selectedBiome, query]);

  const handleOpenCreate = () => {
    setEditingGame(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (game: GameEntry) => {
    setEditingGame(game);
    setModalOpen(true);
  };

  const handleSaveGame = (saved: GameEntry) => {
    setGames((prev) => {
      const idx = prev.findIndex((g) => g.id === saved.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = saved;
        return next;
      }
      return [...prev, saved];
    });
  };

  const handleDeleteGame = (id: string) => {
    setGames((prev) => {
      const next = prev.filter((g) => g.id !== id);
      return next.length > 0 ? next : prev;
    });
  };

  const handleResetDefaults = () => {
    const fresh = resetGamesCatalog();
    setGames(fresh);
    setSelectedBiome('ALL');
    setQuery('');
  };

  return (
    <div className="voxel-grid-bg relative min-h-screen bg-[#06070b] text-zinc-100">
      {/* Subtle Ambient Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 -z-0 h-[520px] bg-[radial-gradient(ellipse_75%_55%_at_68%_0%,rgba(16,185,129,0.12),rgba(14,165,233,0.06)_45%,transparent_80%)]"
      />

      {/* Sticky Top Header */}
      <header className="sticky top-0 z-40 border-b border-zinc-800/80 bg-[#06070b]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
          <a href="#" className="group flex items-center gap-2.5">
            <svg viewBox="0 0 32 32" className="h-7 w-7 shrink-0" aria-hidden="true">
              <polygon points="16,3 29,10 16,17 3,10" fill="#34d399" />
              <polygon points="3,10 16,17 16,29 3,22" fill="#38bdf8" />
              <polygon points="29,10 29,22 16,29 16,17" fill="#fbbf24" />
            </svg>
            <div className="flex items-baseline gap-2.5">
              <span className="text-lg font-black tracking-tight text-white">RIFT</span>
              <span className="font-mono-tech hidden text-[10px] tracking-[0.2em] text-zinc-500 uppercase sm:inline">
                BLOCKY BROWSER WORLDS
              </span>
            </div>
          </a>

          <nav className="flex items-center gap-2 sm:gap-3" aria-label="Primary Navigation">
            <a
              href="#games"
              className="font-mono-tech inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900/85 px-3.5 py-1.5 text-xs font-semibold tracking-wider text-zinc-200 transition hover:border-zinc-600 hover:text-white"
            >
              ALL GAMES
              <span className="rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] text-emerald-300">
                {formatGameCount(games.length)}
              </span>
            </a>

            <button
              type="button"
              onClick={handleOpenCreate}
              className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400 px-3.5 py-1.5 text-xs font-extrabold tracking-wide text-zinc-950 transition hover:bg-emerald-300"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>POST GAME</span>
            </button>
          </nav>
        </div>
      </header>

      <main>
        {/* Hero Section with Interactive Lanyard Pass */}
        <section className="relative mx-auto max-w-6xl px-5 pt-10 pb-14 sm:px-8 sm:pt-14 sm:pb-20">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-8">
            {/* Hero Copy */}
            <div className="lg:col-span-7">
              <div className="font-mono-tech inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900/80 px-3 py-1 text-[11px] font-semibold tracking-[0.2em] text-emerald-300 uppercase">
                <Blocks className="h-3.5 w-3.5" />
                BLOCK BY BLOCK
              </div>

              <h1 className="mt-5 text-4xl font-black tracking-tight text-white sm:text-6xl sm:leading-[1.02]">
                FIVE WORLDS.{' '}
                <span className="bg-gradient-to-r from-emerald-300 via-sky-300 to-amber-300 bg-clip-text text-transparent">
                  YOUR NEXT ADVENTURE.
                </span>
              </h1>

              <p className="mt-5 text-xl font-bold text-zinc-100 sm:text-2xl">
                Good things come in blocks.
              </p>

              <p className="mt-3 max-w-xl text-base leading-relaxed text-zinc-400 sm:text-lg">
                Chop timber, clean the tides, bring in the harvest, defend the bastion, or
                mine deep crystal seams — pre-warmed and ready in your browser.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <a
                  href="#games"
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-xs font-black tracking-[0.14em] text-zinc-950 uppercase shadow-lg shadow-white/5 transition hover:bg-emerald-300"
                >
                  CHOOSE YOUR WORLD
                  <ArrowDown className="h-4 w-4" />
                </a>

                <button
                  type="button"
                  onClick={handleOpenCreate}
                  className="inline-flex items-center gap-2 rounded-xl border border-zinc-700/80 bg-zinc-900/75 px-5 py-3.5 text-xs font-bold tracking-[0.12em] text-zinc-200 uppercase transition hover:border-emerald-400/70 hover:text-white"
                >
                  <Plus className="h-4 w-4 text-emerald-400" />
                  Post Your Game
                </button>
              </div>
            </div>

            {/* Interactive Lanyard Badge */}
            <div className="lg:col-span-5">
              <LanyardPass
                games={games}
                warmedCount={warmedIds.length}
                badgeCount={totalBadges}
                onPostGame={handleOpenCreate}
              />
            </div>
          </div>
        </section>

        {/* Curiosity + Prewarm + Telemetry Strip */}
        <section className="border-y border-zinc-800/80 bg-[#090b10]/85 py-7">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <p className="font-mono-tech text-xs font-semibold tracking-[0.2em] text-zinc-400 uppercase">
                  NO INSTALLS. JUST A LITTLE CURIOSITY.
                </p>
                <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-white">
                  Pick a world. Make it yours.
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="font-mono-tech flex items-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3.5 py-2 text-xs text-emerald-300">
                  <Zap className="h-3.5 w-3.5 animate-pulse" />
                  <span>
                    {warmedIds.length >= games.length && games.length > 0
                      ? `${games.length}/${games.length} WORLDS HOT & READY`
                      : `PRE-LOADING ${warmedIds.length}/${games.length} WORLDS`}
                  </span>
                </div>
                <div className="font-mono-tech flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2 text-xs text-zinc-300">
                  <Gamepad2 className="h-4 w-4 text-emerald-400" />
                  <span>WEBGL INSTANT PLAY</span>
                </div>
              </div>
            </div>

            {telemetryList.length > 0 && (
              <div className="mt-5 grid grid-cols-1 gap-3 border-t border-zinc-800/80 pt-5 sm:grid-cols-2 lg:grid-cols-5">
                {telemetryList.map((rec) => (
                  <div
                    key={rec.gameId}
                    className="rounded-xl border border-zinc-800/90 bg-zinc-950/90 px-3.5 py-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-xs font-bold text-white">{rec.title}</span>
                      <span className="font-mono-tech text-[10px] text-amber-300">
                        Z{rec.bestMilestone}
                      </span>
                    </div>
                    <div className="mt-1 flex items-center justify-between text-[11px] text-zinc-400">
                      <span>
                        {rec.scoreLabel}: <strong className="text-emerald-300">{rec.scoreValue}</strong>
                      </span>
                      {rec.bestRunSec !== null && (
                        <span className="font-mono-tech text-[10px] text-sky-300">
                          {rec.bestRunSec}s PB
                        </span>
                      )}
                    </div>
                    {rec.badges.length > 0 && (
                      <div className="mt-1.5 flex flex-wrap items-center gap-1">
                        <Trophy className="h-3 w-3 shrink-0 text-amber-400" />
                        <span className="truncate text-[10px] text-amber-200/90">
                          {rec.badges.join(' • ')}
                        </span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* #games Catalog Grid */}
        <section id="games" className="mx-auto max-w-6xl px-5 py-14 sm:px-8 sm:py-20">
          <div className="flex flex-col justify-between gap-5 border-b border-zinc-800/80 pb-6 md:flex-row md:items-end">
            <div>
              <div className="font-mono-tech text-xs font-bold tracking-[0.2em] text-emerald-400 uppercase">
                {formatGameCount(games.length)} GAMES / READY TO PLAY
              </div>
              <h2 className="mt-1.5 text-3xl font-black tracking-tight text-white sm:text-4xl">
                Choose Your World
              </h2>
            </div>

            {/* Search, Filter & Manage Controls */}
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search worlds..."
                  aria-label="Search posted games"
                  className="w-44 rounded-xl border border-zinc-800 bg-zinc-950 py-2 pr-3 pl-8 text-xs text-white placeholder:text-zinc-600 focus:border-emerald-400 focus:outline-none sm:w-52"
                />
              </div>

              <button
                type="button"
                onClick={() => setManageMode((m) => !m)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                  manageMode
                    ? 'border-emerald-400/60 bg-emerald-500/15 text-emerald-300'
                    : 'border-zinc-800 bg-zinc-950 text-zinc-300 hover:border-zinc-700 hover:text-white'
                }`}
              >
                <Settings2 className="h-3.5 w-3.5" />
                {manageMode ? 'Done Managing' : 'Edit / Export'}
              </button>
            </div>
          </div>

          {/* Biome Filter Pills */}
          <div className="mt-5 flex flex-wrap items-center gap-2">
            {biomeTabs.map((tag) => {
              const active = selectedBiome === tag;
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setSelectedBiome(tag)}
                  className={`font-mono-tech rounded-full border px-3 py-1 text-[11px] font-semibold tracking-wider transition ${
                    active
                      ? 'border-emerald-400 bg-emerald-400/15 text-emerald-300'
                      : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>

          {/* Games Grid */}
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredGames.map((game, idx) => (
              <GameCard
                key={game.id}
                game={game}
                index={idx}
                manageMode={manageMode}
                onEdit={handleOpenEdit}
                onDelete={handleDeleteGame}
              />
            ))}

            {/* Post New World Slot */}
            <button
              type="button"
              onClick={handleOpenCreate}
              className="group flex min-h-[360px] flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-800 bg-[#080a0f]/70 p-6 text-center transition hover:border-emerald-400/60 hover:bg-[#0b0f16]"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-zinc-800 bg-zinc-900 text-zinc-300 transition group-hover:scale-110 group-hover:border-emerald-400/50 group-hover:text-emerald-300">
                <Plus className="h-5 w-5" />
              </div>
              <div className="font-mono-tech mt-4 text-[11px] font-semibold tracking-[0.2em] text-zinc-500 uppercase">
                EXPAND RIFT
              </div>
              <div className="mt-1 text-lg font-extrabold text-zinc-100 group-hover:text-white">
                Post Another Game
              </div>
              <p className="mt-2 max-w-[230px] text-xs leading-relaxed text-zinc-500">
                Add a live link, upload custom artwork or pick a blocky biome, and
                export cleanly for GitHub.
              </p>
            </button>
          </div>
        </section>

        {/* Closing Editorial Banner */}
        <section className="border-t border-zinc-800/80 bg-[#080a0f] py-16">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <div className="rounded-3xl border border-zinc-800/90 bg-gradient-to-br from-[#0e121a] via-[#090b10] to-[#0b1312] p-8 sm:p-12">
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-mono-tech text-[11px] font-semibold tracking-[0.2em] text-emerald-400 uppercase">
                  SMALL WORLDS. SATISFYING ADVENTURES.
                </span>
                <span className="font-mono-tech rounded-full border border-zinc-700/80 bg-zinc-900 px-2.5 py-0.5 text-[10px] text-zinc-300">
                  PLAY DIRECTLY IN YOUR BROWSER
                </span>
              </div>

              <h2 className="mt-4 max-w-2xl text-3xl font-black tracking-tight text-white sm:text-5xl">
                A little escape. A lot to explore.
              </h2>

              <p className="mt-3 max-w-xl text-base leading-relaxed text-zinc-400">
                Forests, coastlines, and fields. Find your own rhythm in a world of
                blocks.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a
                  href="#games"
                  className="rounded-xl bg-white px-5 py-3 text-xs font-black tracking-[0.14em] text-zinc-950 uppercase transition hover:bg-emerald-300"
                >
                  EXPLORE ALL WORLDS
                </a>
                <button
                  type="button"
                  onClick={handleOpenCreate}
                  className="rounded-xl border border-zinc-700 bg-zinc-900 px-5 py-3 text-xs font-bold tracking-[0.12em] text-zinc-200 uppercase transition hover:border-zinc-500 hover:text-white"
                >
                  Open Post Studio
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-900 bg-[#050609] py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-5 text-xs text-zinc-500 sm:flex-row sm:items-center sm:px-8">
          <div className="font-mono-tech tracking-[0.18em] text-zinc-400 uppercase">
            RIFT / BLOCKY BROWSER WORLDS
          </div>
          <div>© 2026 RIFT</div>
        </div>
      </footer>

      <PostGameModal
        open={modalOpen}
        editingGame={editingGame}
        allGames={games}
        onClose={() => setModalOpen(false)}
        onSaveGame={handleSaveGame}
        onReplaceCatalog={(next) => setGames(next)}
        onResetDefaults={handleResetDefaults}
      />
    </div>
  );
}

export default App;
