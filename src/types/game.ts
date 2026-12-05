export type GameTheme =
  | 'forest'
  | 'ocean'
  | 'farmland'
  | 'volcanic'
  | 'cyber'
  | 'alpine';

export type GameStatus = 'READY TO PLAY' | 'NEW DROP' | 'BETA BUILD';

export interface GameEntry {
  id: string;
  title: string;
  categoryLabel: string;
  biomeTag: string;
  description: string;
  playUrl: string;
  repoUrl?: string;
  coverImage?: string;
  theme: GameTheme;
  status: GameStatus;
  highlights: string[];
  isBuiltIn?: boolean;
  createdAt: string;
}

export interface ThemePalette {
  id: GameTheme;
  label: string;
  accentHex: string;
  badgeClass: string;
  borderGlowClass: string;
  buttonClass: string;
  gradientBg: string;
}
