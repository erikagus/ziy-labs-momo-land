export type AmbientMode = "day" | "space" | "night" | "off";

export const BGM_TRACKS = {
  day: "./assets/audio/bgm-sunny-island.mp3?v=1",
  space: "./assets/audio/bgm-space-adventure.mp3?v=1",
  night: "./assets/audio/bgm-space-adventure.mp3?v=1",
} as const;

export const DEFAULT_BGM_VOLUME = 0.28;
export const DUCKED_BGM_VOLUME = 0.08;

const PLAY_SCREENS: ReadonlySet<string> = new Set([
  "splash",
  "home",
  "lesson-map",
  "games-grid",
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
  "bubble-wash",
  "sticker-book",
  "celebration",
]);

/** Returns the static asset URL for an active ambient mode, or null when muted. */
export function resolveBgmTrack(mode: AmbientMode): string | null {
  if (mode === "off") return null;
  return BGM_TRACKS[mode];
}

/** Ducks background music smoothly when a character voice line is speaking. */
export function resolveBgmVolume(opts: { isVoicePlaying: boolean }): number {
  return opts.isVoicePlaying ? DUCKED_BGM_VOLUME : DEFAULT_BGM_VOLUME;
}

/** Determines whether BGM playback should be active for current state and visibility. */
export function shouldPlayBgm(opts: {
  musicEnabled: boolean;
  mode: AmbientMode;
  isPageHidden: boolean;
}): boolean {
  return opts.musicEnabled && opts.mode !== "off" && !opts.isPageHidden;
}

/** Maps a screen identifier and user preference to the matching BGM track mood. */
export function resolveScreenAmbientMode(
  screen: string,
  musicEnabled: boolean
): AmbientMode {
  if (!musicEnabled || !PLAY_SCREENS.has(screen)) {
    return "off";
  }
  return screen === "space-pop" ? "space" : "day";
}
