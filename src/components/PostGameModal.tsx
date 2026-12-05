import React, { useEffect, useState } from 'react';
import { THEME_PALETTES } from '../data/games';
import { GameEntry, GameStatus, GameTheme } from '../types/game';
import {
  buildGamesTsSnippet,
  compressCoverImage,
  extractBiomeTag,
  parseImportedCatalogJson,
  sanitizeCoverUrl,
  sanitizeHttpUrl,
} from '../utils/catalogStorage';
import { BiomeArtwork } from './BiomeArtwork';
import {
  Check,
  Copy,
  Download,
  ImagePlus,
  Plus,
  RotateCcw,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';

interface PostGameModalProps {
  open: boolean;
  editingGame: GameEntry | null;
  allGames: GameEntry[];
  onClose: () => void;
  onSaveGame: (game: GameEntry) => void;
  onReplaceCatalog: (games: GameEntry[]) => void;
  onResetDefaults: () => void;
}

const THEME_LIST = Object.values(THEME_PALETTES);

export const PostGameModal: React.FC<PostGameModalProps> = ({
  open,
  editingGame,
  allGames,
  onClose,
  onSaveGame,
  onReplaceCatalog,
  onResetDefaults,
}) => {
  const [tab, setTab] = useState<'editor' | 'sync'>('editor');

  const [title, setTitle] = useState('');
  const [categoryLabel, setCategoryLabel] = useState('ARCADE / VOXEL');
  const [description, setDescription] = useState('');
  const [playUrl, setPlayUrl] = useState('');
  const [repoUrl, setRepoUrl] = useState('');
  const [coverImage, setCoverImage] = useState('');
  const [theme, setTheme] = useState<GameTheme>('forest');
  const [status, setStatus] = useState<GameStatus>('READY TO PLAY');
  const [highlightsText, setHighlightsText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [copiedTs, setCopiedTs] = useState(false);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setSyncNotice(null);
    if (editingGame) {
      setTab('editor');
      setTitle(editingGame.title);
      setCategoryLabel(editingGame.categoryLabel);
      setDescription(editingGame.description);
      setPlayUrl(editingGame.playUrl);
      setRepoUrl(editingGame.repoUrl ?? '');
      setCoverImage(editingGame.coverImage ?? '');
      setTheme(editingGame.theme);
      setStatus(editingGame.status);
      setHighlightsText(editingGame.highlights.join(', '));
    } else {
      setTitle('');
      setCategoryLabel('ADVENTURE / BROWSER');
      setDescription('');
      setPlayUrl('');
      setRepoUrl('');
      setCoverImage('');
      setTheme('forest');
      setStatus('NEW DROP');
      setHighlightsText('WebGL 3D, Zero Installs');
    }
  }, [open, editingGame]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    try {
      const compact = await compressCoverImage(file);
      setCoverImage(compact);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load cover image.');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanTitle = title.trim();
    const cleanDesc = description.trim();
    const cleanPlayUrl = sanitizeHttpUrl(playUrl);
    const cleanRepoUrl = repoUrl.trim() ? sanitizeHttpUrl(repoUrl) : undefined;
    const cleanCover = coverImage.trim() ? sanitizeCoverUrl(coverImage) : undefined;

    if (!cleanTitle) {
      setError('Please enter a game title.');
      return;
    }
    if (!cleanPlayUrl) {
      setError('Please enter a valid Play URL starting with https:// or http://.');
      return;
    }
    if (repoUrl.trim() && !cleanRepoUrl) {
      setError('GitHub / Repo URL must start with https:// or http://.');
      return;
    }
    if (coverImage.trim() && !cleanCover) {
      setError('Cover image must be a valid https:// URL or uploaded image file.');
      return;
    }
    if (!cleanDesc) {
      setError('Please add a short game description.');
      return;
    }

    const cleanCat =
      categoryLabel.trim().toUpperCase().slice(0, 36) || 'INDIE / BROWSER';

    const highlights = highlightsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 4);

    const slug = cleanTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'world';

    const entry: GameEntry = {
      id: editingGame?.id ?? `${slug}-${Date.now().toString(36)}`,
      title: cleanTitle.slice(0, 60),
      categoryLabel: cleanCat,
      biomeTag: extractBiomeTag(cleanCat),
      description: cleanDesc.slice(0, 220),
      playUrl: cleanPlayUrl,
      repoUrl: cleanRepoUrl ?? undefined,
      coverImage: cleanCover,
      theme,
      status,
      highlights,
      isBuiltIn: editingGame?.isBuiltIn ?? false,
      createdAt: editingGame?.createdAt ?? new Date().toISOString(),
    };

    onSaveGame(entry);
    onClose();
  };

  const handleCopyTs = async () => {
    const code = buildGamesTsSnippet(allGames);
    try {
      await navigator.clipboard.writeText(code);
      setCopiedTs(true);
      setSyncNotice('Copied src/data/games.ts snippet to clipboard.');
      setTimeout(() => setCopiedTs(false), 2000);
    } catch {
      setSyncNotice('Clipboard unavailable — please use Download games.json below.');
    }
  };

  const handleDownloadJson = () => {
    const blob = new Blob([JSON.stringify(allGames, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'rift-games.json';
    a.click();
    URL.revokeObjectURL(url);
    setSyncNotice('Downloaded rift-games.json.');
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = parseImportedCatalogJson(text);
      if (!parsed) {
        setSyncNotice('Invalid JSON file. Expected an array of RIFT game entries.');
        return;
      }
      onReplaceCatalog(parsed);
      setSyncNotice(`Imported ${parsed.length} games cleanly.`);
    } catch {
      setSyncNotice('Could not read the selected JSON file.');
    }
  };

  const previewPalette = THEME_PALETTES[theme];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="RIFT Game Publisher Studio"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-zinc-800 bg-[#090b10] shadow-2xl">
        {/* Modal Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-300">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-extrabold tracking-tight text-white">
                {editingGame ? `Edit World: ${editingGame.title}` : 'Post a New RIFT World'}
              </h2>
              <p className="text-xs text-zinc-400">
                Publish immediately to your portal or export for GitHub &amp; Render.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex rounded-lg border border-zinc-800 bg-zinc-950 p-0.5">
              <button
                type="button"
                onClick={() => setTab('editor')}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                  tab === 'editor'
                    ? 'bg-zinc-800 text-white'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                Post / Edit
              </button>
              <button
                type="button"
                onClick={() => setTab('sync')}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                  tab === 'sync'
                    ? 'bg-zinc-800 text-white'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                Export &amp; Sync
              </button>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="rounded-lg border border-zinc-800 bg-zinc-900 p-2 text-zinc-400 transition hover:border-zinc-700 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {tab === 'editor' ? (
          <form
            onSubmit={handleSubmit}
            className="grid flex-1 grid-cols-1 gap-6 overflow-y-auto p-5 lg:grid-cols-12"
          >
            {/* Left Form */}
            <div className="space-y-4 lg:col-span-7">
              {error && (
                <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-300">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="font-mono-tech text-[11px] font-semibold text-zinc-400 uppercase">
                    Game Title *
                  </span>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Skyblock Siege"
                    className="mt-1.5 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white placeholder:text-zinc-600 focus:border-emerald-400 focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="font-mono-tech text-[11px] font-semibold text-zinc-400 uppercase">
                    World Tag *
                  </span>
                  <input
                    type="text"
                    required
                    value={categoryLabel}
                    onChange={(e) => setCategoryLabel(e.target.value)}
                    placeholder="e.g. SKYBLOCK / ACTION"
                    className="mt-1.5 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white placeholder:text-zinc-600 focus:border-emerald-400 focus:outline-none"
                  />
                </label>
              </div>

              <label className="block">
                <span className="font-mono-tech text-[11px] font-semibold text-zinc-400 uppercase">
                  Live Play URL *
                </span>
                <input
                  type="url"
                  required
                  value={playUrl}
                  onChange={(e) => setPlayUrl(e.target.value)}
                  placeholder="https://your-game.onrender.com/"
                  className="mt-1.5 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white placeholder:text-zinc-600 focus:border-emerald-400 focus:outline-none"
                />
              </label>

              <label className="block">
                <span className="font-mono-tech text-[11px] font-semibold text-zinc-400 uppercase">
                  Short Description *
                </span>
                <textarea
                  required
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the core loop and blocky world vibe in 1–2 sentences."
                  className="mt-1.5 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white placeholder:text-zinc-600 focus:border-emerald-400 focus:outline-none"
                />
              </label>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="font-mono-tech text-[11px] font-semibold text-zinc-400 uppercase">
                    GitHub URL (Optional)
                  </span>
                  <input
                    type="url"
                    value={repoUrl}
                    onChange={(e) => setRepoUrl(e.target.value)}
                    placeholder="https://github.com/..."
                    className="mt-1.5 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white placeholder:text-zinc-600 focus:border-emerald-400 focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="font-mono-tech text-[11px] font-semibold text-zinc-400 uppercase">
                    Status Pill
                  </span>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as GameStatus)}
                    className="mt-1.5 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white focus:border-emerald-400 focus:outline-none"
                  >
                    <option value="READY TO PLAY">READY TO PLAY</option>
                    <option value="NEW DROP">NEW DROP</option>
                    <option value="BETA BUILD">BETA BUILD</option>
                  </select>
                </label>
              </div>

              <label className="block">
                <span className="font-mono-tech text-[11px] font-semibold text-zinc-400 uppercase">
                  Feature Chips (Comma-Separated)
                </span>
                <input
                  type="text"
                  value={highlightsText}
                  onChange={(e) => setHighlightsText(e.target.value)}
                  placeholder="WebGL 3D, Endless Combos, Custom Skins"
                  className="mt-1.5 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white placeholder:text-zinc-600 focus:border-emerald-400 focus:outline-none"
                />
              </label>

              {/* Biome Theme Swatches */}
              <div>
                <span className="font-mono-tech text-[11px] font-semibold text-zinc-400 uppercase">
                  Biome Palette &amp; Procedural Diorama
                </span>
                <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-6">
                  {THEME_LIST.map((pal) => {
                    const active = theme === pal.id;
                    return (
                      <button
                        key={pal.id}
                        type="button"
                        onClick={() => setTheme(pal.id)}
                        className={`flex flex-col items-center gap-1 rounded-xl border p-2 text-[10px] font-semibold transition ${
                          active
                            ? 'border-white bg-zinc-800 text-white'
                            : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-zinc-700'
                        }`}
                      >
                        <span
                          className="h-4 w-4 rounded-full border border-white/30"
                          style={{ backgroundColor: pal.accentHex }}
                        />
                        <span className="truncate w-full text-center">
                          {pal.label.split(' ')[0]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Cover Art URL or Upload */}
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono-tech text-[11px] font-semibold text-zinc-400 uppercase">
                    Cover Art (Optional — Leave Blank for Animated Biome)
                  </span>
                  {coverImage && (
                    <button
                      type="button"
                      onClick={() => setCoverImage('')}
                      className="text-[11px] text-rose-400 hover:underline"
                    >
                      Clear Image
                    </button>
                  )}
                </div>
                <div className="mt-1.5 flex gap-2">
                  <input
                    type="text"
                    value={coverImage}
                    onChange={(e) => setCoverImage(e.target.value)}
                    placeholder="https://... or upload thumbnail ->"
                    className="flex-1 rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-white placeholder:text-zinc-600 focus:border-emerald-400 focus:outline-none"
                  />
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-xs font-semibold text-zinc-200 transition hover:border-emerald-400 hover:text-white">
                    <ImagePlus className="h-3.5 w-3.5 text-emerald-400" />
                    Upload
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            </div>

            {/* Right Live Preview */}
            <div className="flex flex-col justify-between rounded-2xl border border-zinc-800/80 bg-zinc-950/70 p-4 lg:col-span-5">
              <div>
                <div className="font-mono-tech mb-3 text-[10px] tracking-[0.18em] text-zinc-400 uppercase">
                  LIVE CARD PREVIEW
                </div>
                <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-[#0b0d13]">
                  <div className="relative h-40 w-full border-b border-zinc-800">
                    <BiomeArtwork
                      theme={theme}
                      coverImage={sanitizeCoverUrl(coverImage)}
                      title={title || 'Untitled World'}
                    />
                    <span
                      className={`font-mono-tech absolute top-3 right-3 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${previewPalette.badgeClass}`}
                    >
                      {status}
                    </span>
                  </div>
                  <div className="p-4">
                    <div className="font-mono-tech text-[10px] font-semibold tracking-widest text-zinc-400 uppercase">
                      {categoryLabel || 'WORLD / GAME'}
                    </div>
                    <div className="mt-1 text-lg font-extrabold text-white">
                      {title || 'Your Next Blocky World'}
                    </div>
                    <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-zinc-400">
                      {description ||
                        'Your game description appears here. Drop a link and jump straight in.'}
                    </p>
                    <div
                      className={`mt-4 flex items-center justify-center rounded-xl px-4 py-2 text-xs font-extrabold uppercase ${previewPalette.buttonClass}`}
                    >
                      PLAY NOW
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-5 flex items-center gap-2 border-t border-zinc-800 pt-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-2.5 text-xs font-semibold text-zinc-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-400 px-4 py-2.5 text-xs font-extrabold tracking-wider text-zinc-950 uppercase transition hover:bg-emerald-300"
                >
                  <Plus className="h-4 w-4" />
                  {editingGame ? 'Save Changes' : 'Publish to RIFT'}
                </button>
              </div>
            </div>
          </form>
        ) : (
          <div className="space-y-5 overflow-y-auto p-5">
            {syncNotice && (
              <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-4 py-2.5 text-xs font-medium text-emerald-300">
                {syncNotice}
              </div>
            )}

            <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-4">
              <h3 className="text-sm font-bold text-white">
                How Global Publishing Works on Static Hosting (Render / GitHub Pages)
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                Games posted via the form above save immediately in your browser so you can
                test and organize your showcase. To make newly posted games live for all
                visitors worldwide, copy the updated <code className="text-emerald-300">src/data/games.ts</code>{' '}
                block below into your repository and push to GitHub/Render.
              </p>

              <div className="mt-4 flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={handleCopyTs}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-400 px-4 py-2 text-xs font-extrabold text-zinc-950 transition hover:bg-emerald-300"
                >
                  {copiedTs ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedTs ? 'Copied games.ts' : 'Copy src/data/games.ts'}
                </button>

                <button
                  type="button"
                  onClick={handleDownloadJson}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-2 text-xs font-semibold text-zinc-200 hover:border-zinc-500 hover:text-white"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download rift-games.json
                </button>

                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-2 text-xs font-semibold text-zinc-200 hover:border-zinc-500 hover:text-white">
                  <Upload className="h-3.5 w-3.5" />
                  Import JSON
                  <input
                    type="file"
                    accept=".json,application/json"
                    onChange={handleImportJson}
                    className="hidden"
                  />
                </label>

                <button
                  type="button"
                  onClick={() => {
                    onResetDefaults();
                    setSyncNotice('Restored the default 3 RIFT launch games.');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/20"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset Default 3
                </button>
              </div>
            </div>

            <pre className="font-mono-tech max-h-72 overflow-auto rounded-2xl border border-zinc-800 bg-[#050609] p-4 text-[11px] leading-relaxed text-zinc-300">
              {buildGamesTsSnippet(allGames)}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
};
