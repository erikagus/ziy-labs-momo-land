import { AppState, MiniGameId } from "../types";
import { STICKERS } from "./stickers";

const STORAGE_KEY = "ziy_momo_land_v2";
const VALID_STICKER_IDS = new Set(STICKERS.map((s) => s.id));

export const DEFAULT_APP_STATE: AppState = {
  stars: 10,
  unlockedLevel: 1,
  completedLevels: [],
  unlockedStickers: [],
  musicEnabled: true,
  voiceEnabled: true,
  lastGame: "tap-object",
  activeLevel: null,
};

export function loadAppState(): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_APP_STATE;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    const validGames: MiniGameId[] = [
      "tap-object",
      "drag-habitat",
      "match-card",
      "odd-one-out",
      "count-fun",
      "space-pop",
      "coloring",
    ];
    return {
      stars: typeof parsed.stars === "number" && parsed.stars >= 0 ? parsed.stars : 10,
      unlockedLevel:
        typeof parsed.unlockedLevel === "number" && parsed.unlockedLevel >= 1
          ? Math.min(10, parsed.unlockedLevel)
          : 1,
      completedLevels: Array.isArray(parsed.completedLevels)
        ? parsed.completedLevels.filter((n): n is number => typeof n === "number" && n >= 1 && n <= 10)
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
      lastGame: validGames.includes(parsed.lastGame as MiniGameId)
        ? (parsed.lastGame as MiniGameId)
        : "tap-object",
      activeLevel:
        typeof parsed.activeLevel === "number" && parsed.activeLevel >= 1 && parsed.activeLevel <= 10
          ? parsed.activeLevel
          : null,
    };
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
