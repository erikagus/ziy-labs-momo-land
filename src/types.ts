export type ScreenId =
  | "splash"
  | "home"
  | "lesson-map"
  | "games-grid"
  | "tap-object"
  | "drag-habitat"
  | "match-card"
  | "odd-one-out"
  | "count-fun"
  | "space-pop"
  | "coloring"
  | "color-pop"
  | "shadow-match"
  | "pattern-train"
  | "piano-rainbow"
  | "sticker-book"
  | "celebration"
  | "parent-gate"
  | "parent-corner";

export type MiniGameId =
  | "tap-object"
  | "drag-habitat"
  | "match-card"
  | "odd-one-out"
  | "count-fun"
  | "space-pop"
  | "coloring"
  | "color-pop"
  | "shadow-match"
  | "pattern-train"
  | "piano-rainbow";

export type CharacterId = "momo" | "koko" | "lulu" | "piko";

export interface AppState {
  stars: number;
  unlockedLevel: number;
  completedLevels: number[];
  unlockedStickers: string[];
  musicEnabled: boolean;
  voiceEnabled: boolean;
  lastGame: MiniGameId;
  activeLevel: number | null;
}
