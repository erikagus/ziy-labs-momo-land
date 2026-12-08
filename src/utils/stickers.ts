export const STICKER_COST = 15;
export const TOTAL_LEVELS = 10;

export type StickerTier = "Manis" | "Ajaib" | "Legendaris";

export interface StickerDef {
  id: string;
  name: string;
  img: string;
  tier: StickerTier;
  bg: string;
  accent: string;
}

export const STICKERS: readonly StickerDef[] = [
  {
    id: "momo-party",
    name: "Momo Pesta",
    img: "./assets/art/momo-celebrate-win.png",
    tier: "Legendaris",
    bg: "#FEF3C7",
    accent: "#D97706",
  },
  {
    id: "piko-pilot",
    name: "Kapten Piko",
    img: "./assets/art/piko-island-tebak.png",
    tier: "Legendaris",
    bg: "#DBEAFE",
    accent: "#2563EB",
  },
  {
    id: "koko-dino",
    name: "Koko Ceria",
    img: "./assets/art/koko-island-main.png",
    tier: "Ajaib",
    bg: "#DCFCE7",
    accent: "#16A34A",
  },
  {
    id: "lulu-art",
    name: "Lulu Pelukis",
    img: "./assets/art/lulu-island-mewarnai.png",
    tier: "Ajaib",
    bg: "#FCE7F3",
    accent: "#DB2777",
  },
  {
    id: "roket-super",
    name: "Roket Super",
    img: "./assets/art/roket-space-cutout.png",
    tier: "Legendaris",
    bg: "#EDE9FE",
    accent: "#7C3AED",
  },
  {
    id: "pelangi-cerah",
    name: "Pelangi Ajaib",
    img: "./assets/art/quiz-pelangi.png",
    tier: "Ajaib",
    bg: "#E0F2FE",
    accent: "#0284C7",
  },
  {
    id: "eskrim-manis",
    name: "Es Krim Yummy",
    img: "./assets/art/quiz-eskrim.png",
    tier: "Manis",
    bg: "#FFE4E6",
    accent: "#E11D48",
  },
  {
    id: "pesawat-biru",
    name: "Pesawat Awan",
    img: "./assets/art/quiz-pesawat.png",
    tier: "Manis",
    bg: "#E0F2FE",
    accent: "#0369A1",
  },
  {
    id: "kereta-ceria",
    name: "Kereta Ceria",
    img: "./assets/art/quiz-kereta.png",
    tier: "Manis",
    bg: "#FEF3C7",
    accent: "#B45309",
  },
  {
    id: "penguin-lucu",
    name: "Pinguin Salju",
    img: "./assets/art/animal-penguin.png",
    tier: "Manis",
    bg: "#E0E7FF",
    accent: "#4338CA",
  },
  {
    id: "monyet-hutan",
    name: "Monyet Lincah",
    img: "./assets/art/animal-monyet.png",
    tier: "Manis",
    bg: "#ECFCCB",
    accent: "#4D7C0F",
  },
  {
    id: "bintang-emas",
    name: "Bintang Emas",
    img: "./assets/art/bintang-space-cutout.png",
    tier: "Ajaib",
    bg: "#FEF9C3",
    accent: "#CA8A04",
  },
] as const;

export function canUnlockSticker(stars: number, unlockedStickers: readonly string[]): boolean {
  if (stars < STICKER_COST) return false;
  const owned = new Set(unlockedStickers);
  return STICKERS.some((sticker) => !owned.has(sticker.id));
}

export function pickNextSticker(
  unlockedStickers: readonly string[],
  rand = Math.random()
): StickerDef | null {
  const owned = new Set(unlockedStickers);
  const remaining = STICKERS.filter((sticker) => !owned.has(sticker.id));
  if (remaining.length === 0) return null;
  const clamped = Math.max(0, Math.min(0.999999, rand));
  const idx = Math.floor(clamped * remaining.length);
  return remaining[idx];
}

export function unlockNextSticker(
  state: { stars: number; unlockedStickers: readonly string[] },
  rand = Math.random()
): { unlocked: StickerDef; stars: number; unlockedStickers: string[] } | null {
  if (state.stars < STICKER_COST) return null;
  const unlocked = pickNextSticker(state.unlockedStickers, rand);
  if (!unlocked) return null;
  const nextSet = Array.from(new Set([...state.unlockedStickers, unlocked.id]));
  return {
    unlocked,
    stars: state.stars - STICKER_COST,
    unlockedStickers: nextSet,
  };
}

export function isAllLevelsCompleted(completedLevels: readonly number[]): boolean {
  const uniqueValid = new Set(
    completedLevels.filter((lvl) => Number.isInteger(lvl) && lvl >= 1 && lvl <= TOTAL_LEVELS)
  );
  return uniqueValid.size >= TOTAL_LEVELS;
}

export interface ChildProgressSummary {
  completedCount: number;
  totalLevels: number;
  completionPercent: number;
  stickerCount: number;
  totalStickers: number;
  isGrandChampion: boolean;
  canOpenGift: boolean;
}

export function computeChildProgressSummary(opts: {
  stars: number;
  completedLevels: readonly number[];
  unlockedStickers: readonly string[];
}): ChildProgressSummary {
  const validLevels = new Set(
    opts.completedLevels.filter((lvl) => Number.isInteger(lvl) && lvl >= 1 && lvl <= TOTAL_LEVELS)
  );
  const validIds = new Set(STICKERS.map((s) => s.id));
  const ownedStickers = new Set(opts.unlockedStickers.filter((id) => validIds.has(id)));
  const completedCount = validLevels.size;
  const stickerCount = ownedStickers.size;
  return {
    completedCount,
    totalLevels: TOTAL_LEVELS,
    completionPercent: Math.round((completedCount / TOTAL_LEVELS) * 100),
    stickerCount,
    totalStickers: STICKERS.length,
    isGrandChampion: completedCount >= TOTAL_LEVELS,
    canOpenGift: canUnlockSticker(opts.stars, Array.from(ownedStickers)),
  };
}
