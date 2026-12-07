import { GameEntry } from '../types/game';

export interface RiftGameRecord {
  gameId: 'timberfall' | 'every-last-grain' | 'tide-and-salvage' | 'hexabastion' | 'deep-vein';
  title: string;
  scoreLabel: string;
  scoreValue: number;
  bestMilestone: number;
  bestRunSec: number | null;
  badges: string[];
  updatedAt: string;
}

export const RIFT_TELEMETRY_KEY = 'rift_studio_telemetry_v1';

export function loadRiftTelemetry(): Record<string, RiftGameRecord> {
  try {
    const raw = window.localStorage.getItem(RIFT_TELEMETRY_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object') return {};
    return parsed as Record<string, RiftGameRecord>;
  } catch {
    return {};
  }
}

function ensureHeadLink(rel: string, href: string) {
  if (typeof document === 'undefined') return;
  const existing = document.head.querySelector(`link[rel="${rel}"][href="${href}"]`);
  if (existing) return;
  const link = document.createElement('link');
  link.rel = rel;
  link.href = href;
  if (rel === 'prefetch') {
    link.as = 'document';
  }
  document.head.appendChild(link);
}

/**
 * Quietly wakes & preloads all hosted RIFT worlds in the background after first paint
 * using preconnect + prefetch + no-cors background fetch so visitors experience
 * instant launches without X-Frame-Options frame errors.
 */
export function prewarmWorlds(
  games: GameEntry[],
  onUpdate?: (warmedIds: string[]) => void,
): () => void {
  if (typeof window === 'undefined' || games.length === 0) {
    return () => {};
  }

  let cancelled = false;
  const warmed = new Set<string>();
  const controller = new AbortController();

  const pingAll = () => {
    for (const game of games) {
      try {
        const parsed = new URL(game.playUrl);
        ensureHeadLink('dns-prefetch', parsed.origin);
        ensureHeadLink('preconnect', parsed.origin);
        ensureHeadLink('prefetch', game.playUrl);
      } catch {
        // Ignore malformed URLs
      }

      void fetch(game.playUrl, {
        mode: 'no-cors',
        cache: 'no-store',
        signal: controller.signal,
      })
        .then(() => {
          if (cancelled) return;
          warmed.add(game.id);
          onUpdate?.(Array.from(warmed));
        })
        .catch(() => {
          // Non-fatal background warm-up error (offline or aborted)
        });
    }
  };

  const t1 = window.setTimeout(pingAll, 350);
  const t2 = window.setTimeout(() => {
    if (!cancelled) pingAll();
  }, 26000);

  return () => {
    cancelled = true;
    window.clearTimeout(t1);
    window.clearTimeout(t2);
    controller.abort();
  };
}
