import React from 'react';
import { THEME_PALETTES } from '../data/games';
import { GameEntry } from '../types/game';
import { BiomeArtwork } from './BiomeArtwork';
import { ArrowUpRight, Code2, Pencil, Trash2 } from 'lucide-react';

interface GameCardProps {
  game: GameEntry;
  index: number;
  manageMode: boolean;
  onEdit: (game: GameEntry) => void;
  onDelete: (id: string) => void;
}

export const GameCard: React.FC<GameCardProps> = ({
  game,
  index,
  manageMode,
  onEdit,
  onDelete,
}) => {
  const palette = THEME_PALETTES[game.theme] ?? THEME_PALETTES.forest;
  const numStr = String(index + 1).padStart(2, '0');
  const showControls = manageMode || !game.isBuiltIn;

  return (
    <article
      className={`group relative flex flex-col overflow-hidden rounded-2xl border border-zinc-800/90 bg-[#0b0d13] transition duration-300 hover:-translate-y-1 hover:shadow-2xl ${palette.borderGlowClass}`}
    >
      {/* Visual Biome Cover */}
      <div className="relative h-48 w-full overflow-hidden border-b border-zinc-800/80">
        <BiomeArtwork
          theme={game.theme}
          coverImage={game.coverImage}
          title={game.title}
        />

        <div className="pointer-events-none absolute inset-x-3 top-3 flex items-center justify-between gap-2">
          <span className="font-mono-tech rounded-md border border-zinc-700/80 bg-zinc-950/85 px-2 py-0.5 text-[11px] font-bold text-zinc-200 backdrop-blur-md">
            {numStr}
          </span>
          <span
            className={`font-mono-tech rounded-full border px-2.5 py-0.5 text-[10px] font-semibold tracking-wider backdrop-blur-md ${palette.badgeClass}`}
          >
            {game.status}
          </span>
        </div>

        {showControls && (
          <div className="absolute right-3 bottom-3 flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onEdit(game)}
              title={`Edit ${game.title}`}
              aria-label={`Edit ${game.title}`}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-700/90 bg-zinc-950/90 text-zinc-200 shadow transition hover:border-emerald-400 hover:text-emerald-300"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(game.id)}
              title={`Remove ${game.title}`}
              aria-label={`Remove ${game.title}`}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-700/90 bg-zinc-950/90 text-zinc-300 shadow transition hover:border-rose-500 hover:text-rose-400"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="font-mono-tech text-[11px] font-semibold tracking-[0.16em] text-zinc-400 uppercase">
            {game.categoryLabel}
          </div>
          <h3 className="mt-1.5 text-xl font-extrabold tracking-tight text-white">
            {game.title}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-zinc-400">
            {game.description}
          </p>

          {game.highlights.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {game.highlights.map((tag) => (
                <span
                  key={tag}
                  className="rounded-md border border-zinc-800 bg-zinc-900/80 px-2 py-0.5 text-[11px] font-medium text-zinc-300"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="mt-6 flex items-center gap-2 border-t border-zinc-800/80 pt-4">
          <a
            href={game.playUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-extrabold tracking-wider uppercase transition ${palette.buttonClass}`}
          >
            PLAY NOW
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>

          {game.repoUrl && (
            <a
              href={game.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              title="View GitHub Source"
              aria-label={`View ${game.title} GitHub repository`}
              className="inline-flex h-[38px] w-[38px] items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900/90 text-zinc-400 transition hover:border-zinc-600 hover:text-white"
            >
              <Code2 className="h-4 w-4" />
            </a>
          )}
        </div>
      </div>
    </article>
  );
};
