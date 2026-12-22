import type { AppState, MiniGameId } from "../types.ts";
import { STICKERS, TOTAL_LEVELS } from "./stickers.ts";

const STORAGE_KEY = "ziy_momo_land_v2";
const VALID_STICKER_IDS = new Set(STICKERS.map((s) => s.id));
const VALID_GAMES: readonly MiniGameId[] = [
  "tap-object",
  "drag-habitat",
  "match-card",
  "odd-one-out",
  "count-fun",
  "space-pop",
  "coloring",
  "color-pop",
  "shadow-match",
  "pattern-train",
  "piano-rainbow",
];

export const DEFAULT_APP_STATE: AppState = {
  stars: 0,
  unlockedLevel: 1,
  completedLevels: [],
  unlockedStickers: [],
  musicEnabled: true,
  voiceEnabled: true,
  lastGame: "tap-object",
  activeLevel: null,
};

export function parseAppState(raw: string | null): AppState {
  if (!raw) return DEFAULT_APP_STATE;
  try {
    const parsed = JSON.parse(raw) as Partial<AppState>;
    return {
      stars: typeof parsed.stars === "number" && parsed.stars >= 0 ? parsed.stars : 0,
      unlockedLevel:
        typeof parsed.unlockedLevel === "number" && parsed.unlockedLevel >= 1
          ? Math.min(TOTAL_LEVELS, parsed.unlockedLevel)
          : 1,
      completedLevels: Array.isArray(parsed.completedLevels)
        ? parsed.completedLevels.filter(
            (n): n is number => typeof n === "number" && n >= 1 && n <= TOTAL_LEVELS
          )
        : [],
      unlockedStickers: Array.isArray(parsed.unlockedStickers)
        ? Array.from(
            new Set(
              parsed.unlockedStickers.filter(
                (id): id is string => typeof id === "string" && VALID_STICKER_IDS.has(id)
              )
            )
          )
        : [],
      musicEnabled: typeof parsed.musicEnabled === "boolean" ? parsed.musicEnabled : true,
      voiceEnabled: typeof parsed.voiceEnabled === "boolean" ? parsed.voiceEnabled : true,
      lastGame: VALID_GAMES.includes(parsed.lastGame as MiniGameId)
        ? (parsed.lastGame as MiniGameId)
        : "tap-object",
      activeLevel:
        typeof parsed.activeLevel === "number" &&
        parsed.activeLevel >= 1 &&
        parsed.activeLevel <= TOTAL_LEVELS
          ? parsed.activeLevel
          : null,
    };
  } catch {
    return DEFAULT_APP_STATE;
  }
}

export function loadAppState(): AppState {
  try {
    return parseAppState(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return DEFAULT_APP_STATE;
  }
}

export function saveAppState(state: AppState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}
