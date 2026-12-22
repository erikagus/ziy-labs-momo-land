import type { ScreenId } from "../types.ts";

export type HomeMascotId = "momo" | "koko" | "lulu" | "piko";

export interface HomeDioramaMascot {
  id: HomeMascotId;
  name: string;
  image: string;
  leftPct: number;
  bottomPct: number;
  size: number;
  speechText: string;
  voiceText: string;
  bobDelay: number;
}

export interface HomeBottomAction {
  target: Extract<ScreenId, "games-grid" | "lesson-map" | "sticker-book">;
  label: string;
  ariaLabel: string;
  variant: "gold" | "cyan" | "coral";
  primary?: boolean;
  voiceText: string;
}

export const HOME_DIORAMA_MASCOTS: readonly HomeDioramaMascot[] = [
  {
    id: "momo",
    name: "Momo",
    image: "./assets/momo-fullbody.png",
    leftPct: 58,
    bottomPct: 43,
    size: 84,
    speechText: "Ayo belajar seru!",
    voiceText: "Ayo belajar seru bareng Momo!",
    bobDelay: 0,
  },
  {
    id: "koko",
    name: "Koko",
    image: "./assets/koko-dino.png",
    leftPct: 21,
    bottomPct: 35,
    size: 82,
    speechText: "Main game yuk!",
    voiceText: "Kita main game seru yuk!",
    bobDelay: 0.35,
  },
  {
    id: "lulu",
    name: "Lulu",
    image: "./assets/lulu-elephant.png",
    leftPct: 79,
    bottomPct: 31,
    size: 84,
    speechText: "Yuk mewarnai!",
    voiceText: "Ayo mewarnai bareng Lulu!",
    bobDelay: 0.65,
  },
  {
    id: "piko",
    name: "Piko",
    image: "./assets/piko-chick.png",
    leftPct: 43,
    bottomPct: 23,
    size: 78,
    speechText: "Tebak gambar yuk!",
    voiceText: "Ayo main tebak gambar!",
    bobDelay: 0.9,
  },
];

export const HOME_BOTTOM_ACTIONS: readonly HomeBottomAction[] = [
  {
    target: "games-grid",
    label: "GAME",
    ariaLabel: "Pilih Game",
    variant: "gold",
    voiceText: "Kita main game seru yuk!",
  },
  {
    target: "lesson-map",
    label: "MAIN",
    ariaLabel: "Mulai Main",
    variant: "cyan",
    primary: true,
    voiceText: "Yey! Ayo mulai petualangan!",
  },
  {
    target: "sticker-book",
    label: "STIKER",
    ariaLabel: "Buku Stiker",
    variant: "coral",
    voiceText: "Yey! Ayo mulai petualangan!",
  },
];

export function getHomeMascotById(id: string): HomeDioramaMascot | undefined {
  return HOME_DIORAMA_MASCOTS.find((mascot) => mascot.id === id);
}
