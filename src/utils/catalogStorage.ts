import { DEFAULT_GAMES, THEME_PALETTES } from '../data/games';
import { GameEntry, GameStatus, GameTheme } from '../types/game';

export const RIFT_CATALOG_STORAGE_KEY = 'rift_games_catalog_v1';

const VALID_STATUSES: ReadonlySet<GameStatus> = new Set([
  'READY TO PLAY',
  'NEW DROP',
  'BETA BUILD',
]);

export function sanitizeHttpUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function sanitizeCoverUrl(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,[a-zA-Z0-9+/=]+$/.test(trimmed)) {
    return trimmed;
  }
  return sanitizeHttpUrl(trimmed) ?? undefined;
}

export function extractBiomeTag(categoryLabel: string): string {
  const primary = categoryLabel.split('/')[0]?.trim().toUpperCase() || 'WORLD';
  return primary.slice(0, 18);
}

export function formatGameCount(count: number): string {
  return String(Math.max(0, count)).padStart(2, '0');
}

function sanitizeGameEntry(raw: unknown): GameEntry | null {
  if (!raw || typeof raw !== 'object') return null;
  const rec = raw as Record<string, unknown>;
  if (typeof rec.id !== 'string' || typeof rec.title !== 'string') return null;
  if (typeof rec.playUrl !== 'string' || typeof rec.description !== 'string') return null;

  const safePlayUrl = sanitizeHttpUrl(rec.playUrl);
  if (!safePlayUrl) return null;

  const theme: GameTheme =
    typeof rec.theme === 'string' &&
    Object.prototype.hasOwnProperty.call(THEME_PALETTES, rec.theme)
      ? (rec.theme as GameTheme)
      : 'forest';

  const status: GameStatus =
    typeof rec.status === 'string' && VALID_STATUSES.has(rec.status as GameStatus)
      ? (rec.status as GameStatus)
      : 'READY TO PLAY';

  const categoryLabel =
    typeof rec.categoryLabel === 'string' && rec.categoryLabel.trim()
      ? rec.categoryLabel.trim().toUpperCase().slice(0, 36)
      : 'INDIE / BROWSER';

  const highlights = Array.isArray(rec.highlights)
    ? rec.highlights
        .filter((h): h is string => typeof h === 'string' && h.trim().length > 0)
        .map((h) => h.trim().slice(0, 28))
        .slice(0, 4)
    : [];

  return {
    id: rec.id.trim().slice(0, 64),
    title: rec.title.trim().slice(0, 60),
    categoryLabel,
    biomeTag:
      typeof rec.biomeTag === 'string' && rec.biomeTag.trim()
        ? rec.biomeTag.trim().toUpperCase().slice(0, 18)
        : extractBiomeTag(categoryLabel),
    description: rec.description.trim().slice(0, 220),
    playUrl: safePlayUrl,
    repoUrl: typeof rec.repoUrl === 'string' ? sanitizeHttpUrl(rec.repoUrl) ?? undefined : undefined,
    coverImage: sanitizeCoverUrl(typeof rec.coverImage === 'string' ? rec.coverImage : undefined),
    theme,
    status,
    highlights,
    isBuiltIn: Boolean(rec.isBuiltIn),
    createdAt:
      typeof rec.createdAt === 'string' && rec.createdAt.trim()
        ? rec.createdAt
        : new Date().toISOString(),
  };
}

export function loadGamesCatalog(): GameEntry[] {
  try {
    const raw = window.localStorage.getItem(RIFT_CATALOG_STORAGE_KEY);
    if (!raw) return DEFAULT_GAMES;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return DEFAULT_GAMES;
    const clean = parsed
      .map(sanitizeGameEntry)
      .filter((entry): entry is GameEntry => entry !== null);
    if (clean.length === 0) return DEFAULT_GAMES;

    // Ensure newly added official RIFT built-in worlds always appear for returning users
    const byId = new Map<string, GameEntry>(clean.map((g) => [g.id, g]));
    for (const def of DEFAULT_GAMES) {
      if (!byId.has(def.id)) {
        clean.push(def);
      } else {
        const idx = clean.findIndex((g) => g.id === def.id);
        if (idx >= 0 && clean[idx].isBuiltIn) {
          clean[idx] = { ...def, coverImage: clean[idx].coverImage ?? def.coverImage };
        }
      }
    }
    return clean;
  } catch {
    return DEFAULT_GAMES;
  }
}

export function saveGamesCatalog(games: GameEntry[]): boolean {
  try {
    window.localStorage.setItem(RIFT_CATALOG_STORAGE_KEY, JSON.stringify(games));
    return true;
  } catch {
    return false;
  }
}

export function resetGamesCatalog(): GameEntry[] {
  try {
    window.localStorage.removeItem(RIFT_CATALOG_STORAGE_KEY);
  } catch {
    // Ignore storage removal failure in restricted environments.
  }
  return DEFAULT_GAMES;
}

export function parseImportedCatalogJson(jsonText: string): GameEntry[] | null {
  try {
    const parsed: unknown = JSON.parse(jsonText);
    if (!Array.isArray(parsed)) return null;
    const clean = parsed
      .map(sanitizeGameEntry)
      .filter((entry): entry is GameEntry => entry !== null);
    return clean.length > 0 ? clean : null;
  } catch {
    return null;
  }
}

export function buildGamesTsSnippet(games: GameEntry[]): string {
  const sanitized = games.map((g) => ({
    ...g,
    coverImage: g.coverImage?.startsWith('data:') ? undefined : g.coverImage,
  }));
  return `// Replace DEFAULT_GAMES in src/data/games.ts and push to GitHub/Render to publish globally:\nexport const DEFAULT_GAMES = ${JSON.stringify(sanitized, null, 2)};\n`;
}

export function compressCoverImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Please select a PNG, JPEG, or WebP image file.'));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid or corrupt image file.'));
      img.onload = () => {
        const maxW = 800;
        const maxH = 450;
        const scale = Math.min(1, maxW / img.width, maxH / img.height);
        const targetW = Math.max(1, Math.round(img.width * scale));
        const targetH = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable for image compression.'));
          return;
        }
        ctx.drawImage(img, 0, 0, targetW, targetH);
        const dataUrl = canvas.toDataURL('image/webp', 0.84);
        if (dataUrl.startsWith('data:image/webp')) {
          resolve(dataUrl);
        } else {
          resolve(canvas.toDataURL('image/jpeg', 0.85));
        }
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
