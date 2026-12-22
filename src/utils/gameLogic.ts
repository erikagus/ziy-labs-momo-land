export function getLevelStarDisplay(
  level: number,
  completedLevels: readonly number[]
): "earned" | "empty" {
  return completedLevels.includes(level) ? "earned" : "empty";
}

function shuffleWithRng<T>(arr: readonly T[], rng: () => number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const clamped = Math.max(0, Math.min(0.999999, rng()));
    const j = Math.floor(clamped * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export type OddVariant = "normal" | "champion";

export interface OddRound {
  options: string[];
  oddIndex: number;
}

const NORMAL_ODD_PAIRS: readonly (readonly [string, string])[] = [
  ["piko-portrait", "koko-portrait"],
  ["apple", "banana"],
  ["star", "plane"],
  ["momo-portrait", "lulu-portrait"],
  ["icecream", "ball"],
  ["car", "strawberry"],
  ["rocket", "watermelon"],
  ["fish", "sun"],
  ["penguin", "crown"],
  ["train", "balloon"],
  ["monkey", "giftbox"],
  ["bird", "rainbow"],
];

const CHAMPION_ODD_PAIRS: readonly (readonly [string, string])[] = [
  ["apple", "banana"],
  ["strawberry", "watermelon"],
  ["monkey", "bird"],
  ["fish", "penguin"],
  ["car", "train"],
  ["momo-portrait", "koko-portrait"],
  ["piko-portrait", "lulu-portrait"],
  ["star", "sun"],
  ["plane", "rocket"],
  ["crown", "giftbox"],
];

export function buildOddOneOutRounds(
  variant: OddVariant = "normal",
  rng: () => number = Math.random
): OddRound[] {
  const sourcePool = variant === "champion" ? CHAMPION_ODD_PAIRS : NORMAL_ODD_PAIRS;
  const targetCount = variant === "champion" ? 6 : 5;
  const picked = shuffleWithRng(sourcePool, rng).slice(0, targetCount);

  return picked.map(([pairA, pairB]) => {
    const swap = rng() < 0.5;
    const baseItem = swap ? pairB : pairA;
    const oddItem = swap ? pairA : pairB;
    const oddIndex = Math.floor(Math.max(0, Math.min(0.999999, rng())) * 4);
    const options = [baseItem, baseItem, baseItem, baseItem];
    options[oddIndex] = oddItem;
    return { options, oddIndex };
  });
}

export interface ColorDef {
  id: string;
  label: string;
  fill: string;
  shade: string;
  lip: string;
  textDark?: boolean;
}

export const COLOR_PALETTE: readonly ColorDef[] = [
  { id: "merah", label: "Merah", fill: "#FB7185", shade: "#E11D48", lip: "#9F1239" },
  { id: "biru-muda", label: "Biru Muda", fill: "#38BDF8", shade: "#0284C7", lip: "#0369A1" },
  { id: "cokelat", label: "Cokelat", fill: "#B45309", shade: "#78350F", lip: "#451A03" },
  { id: "hijau", label: "Hijau", fill: "#4ADE80", shade: "#16A34A", lip: "#14532D" },
  {
    id: "kuning",
    label: "Kuning",
    fill: "#FACC15",
    shade: "#EAB308",
    lip: "#A16207",
    textDark: true,
  },
  { id: "ungu", label: "Ungu", fill: "#C084FC", shade: "#7C3AED", lip: "#4C1D95" },
  { id: "biru-tua", label: "Biru Tua", fill: "#3B82F6", shade: "#1D4ED8", lip: "#1E3A8A" },
];

export interface ColorPopRound {
  target: ColorDef;
  choices: ColorDef[];
}

export function buildColorPopRounds(
  roundCount = 5,
  rng: () => number = Math.random
): ColorPopRound[] {
  const count = Math.min(COLOR_PALETTE.length, Math.max(1, roundCount));
  const targets = shuffleWithRng(COLOR_PALETTE, rng).slice(0, count);

  return targets.map((target) => {
    const distractors = shuffleWithRng(
      COLOR_PALETTE.filter((c) => c.id !== target.id),
      rng
    ).slice(0, 3);
    const choices = shuffleWithRng([target, ...distractors], rng);
    return { target, choices };
  });
}

export const SILHOUETTE_ITEMS = [
  "monkey",
  "fish",
  "penguin",
  "bird",
  "dino",
  "elephant",
  "octopus",
  "crown",
  "giftbox",
  "basket",
  "balloon",
  "momo",
  "koko",
  "lulu",
  "piko",
] as const;

export type SilhouetteItemId = (typeof SILHOUETTE_ITEMS)[number];

export type HabitatId = "forest" | "ocean";

export interface HabitatAnimalDef {
  id: "monkey" | "bird" | "dino" | "elephant" | "fish" | "penguin" | "octopus";
  name: string;
  habitat: HabitatId;
}

export const HABITAT_ANIMALS: readonly HabitatAnimalDef[] = [
  { id: "monkey", name: "Monyet", habitat: "forest" },
  { id: "bird", name: "Burung", habitat: "forest" },
  { id: "dino", name: "Dino", habitat: "forest" },
  { id: "elephant", name: "Gajah", habitat: "forest" },
  { id: "fish", name: "Ikan", habitat: "ocean" },
  { id: "penguin", name: "Penguin", habitat: "ocean" },
  { id: "octopus", name: "Gurita", habitat: "ocean" },
];

export function pickHabitatAnimals(rng: () => number = Math.random): HabitatAnimalDef[] {
  const forest = shuffleWithRng(
    HABITAT_ANIMALS.filter((a) => a.habitat === "forest"),
    rng
  ).slice(0, 2);
  const ocean = shuffleWithRng(
    HABITAT_ANIMALS.filter((a) => a.habitat === "ocean"),
    rng
  ).slice(0, 2);
  return shuffleWithRng([...forest, ...ocean], rng);
}

export interface ShadowMatchRound {
  target: SilhouetteItemId;
  options: SilhouetteItemId[];
}

export function buildShadowMatchRounds(
  roundCount = 5,
  rng: () => number = Math.random
): ShadowMatchRound[] {
  const count = Math.min(SILHOUETTE_ITEMS.length, Math.max(1, roundCount));
  const targets = shuffleWithRng(SILHOUETTE_ITEMS, rng).slice(0, count);

  return targets.map((target) => {
    const distractors = shuffleWithRng(
      SILHOUETTE_ITEMS.filter((id) => id !== target),
      rng
    ).slice(0, 3);
    const options = shuffleWithRng([target, ...distractors], rng);
    return { target, options };
  });
}

export interface PatternRound {
  sequence: string[];
  answer: string;
  options: string[];
  kind: "ABAB" | "AAB";
}

const PATTERN_ITEMS = [
  "apple",
  "banana",
  "strawberry",
  "watermelon",
  "star",
  "sun",
  "ball",
  "icecream",
  "car",
  "train",
  "plane",
  "rocket",
  "monkey",
  "fish",
  "penguin",
  "bird",
] as const;

export function buildPatternRounds(
  roundCount = 5,
  rng: () => number = Math.random
): PatternRound[] {
  const rounds: PatternRound[] = [];

  for (let i = 0; i < roundCount; i++) {
    const kind: "ABAB" | "AAB" = i < 3 ? "ABAB" : "AAB";
    const [itemA, itemB, itemC] = shuffleWithRng(PATTERN_ITEMS, rng).slice(0, 3);
    const sequence =
      kind === "ABAB" ? [itemA, itemB, itemA] : [itemA, itemA, itemB, itemA];
    const answer = kind === "ABAB" ? itemB : itemA;
    const otherInPattern = kind === "ABAB" ? itemA : itemB;
    const options = shuffleWithRng([answer, otherInPattern, itemC], rng);
    rounds.push({ sequence, answer, options, kind });
  }

  return rounds;
}

export interface RainbowNoteDef {
  index: number;
  solfege: string;
  label: string;
  freq: number;
  color: string;
  shade: string;
  lip: string;
}

export const RAINBOW_NOTES: readonly RainbowNoteDef[] = [
  { index: 0, solfege: "Do", label: "C", freq: 523.25, color: "#FB7185", shade: "#E11D48", lip: "#9F1239" },
  { index: 1, solfege: "Re", label: "D", freq: 587.33, color: "#FB923C", shade: "#EA580C", lip: "#9A3412" },
  { index: 2, solfege: "Mi", label: "E", freq: 659.25, color: "#FACC15", shade: "#EAB308", lip: "#A16207" },
  { index: 3, solfege: "Fa", label: "F", freq: 698.46, color: "#4ADE80", shade: "#16A34A", lip: "#14532D" },
  { index: 4, solfege: "Sol", label: "G", freq: 783.99, color: "#38BDF8", shade: "#0284C7", lip: "#0369A1" },
  { index: 5, solfege: "La", label: "A", freq: 880.0, color: "#818CF8", shade: "#4F46E5", lip: "#312E81" },
  { index: 6, solfege: "Si", label: "B", freq: 987.77, color: "#C084FC", shade: "#9333EA", lip: "#581C87" },
];

export interface RainbowSongDef {
  id: string;
  title: string;
  notes: readonly number[];
}

export const RAINBOW_SONGS: readonly RainbowSongDef[] = [
  { id: "bintang-kecil", title: "Bintang Kecil", notes: [0, 0, 4, 4, 5, 5, 4] },
  { id: "pelangi-ceria", title: "Pelangi Ceria", notes: [2, 2, 3, 4, 4, 3, 2] },
  { id: "tangga-pelangi", title: "Tangga Pelangi", notes: [0, 1, 2, 3, 4, 5, 6] },
];

export interface SongAdvanceResult {
  matched: boolean;
  songCompleted: boolean;
  allCompleted: boolean;
  nextSongIndex: number;
  nextStepIndex: number;
}

export function advanceSongStep(
  songIndex: number,
  stepIndex: number,
  tappedNoteIndex: number
): SongAdvanceResult {
  const song = RAINBOW_SONGS[songIndex];
  if (!song || song.notes[stepIndex] !== tappedNoteIndex) {
    return {
      matched: false,
      songCompleted: false,
      allCompleted: false,
      nextSongIndex: songIndex,
      nextStepIndex: stepIndex,
    };
  }

  const isLastStep = stepIndex >= song.notes.length - 1;
  if (!isLastStep) {
    return {
      matched: true,
      songCompleted: false,
      allCompleted: false,
      nextSongIndex: songIndex,
      nextStepIndex: stepIndex + 1,
    };
  }

  const isLastSong = songIndex >= RAINBOW_SONGS.length - 1;
  if (isLastSong) {
    return {
      matched: true,
      songCompleted: true,
      allCompleted: true,
      nextSongIndex: songIndex,
      nextStepIndex: stepIndex,
    };
  }

  return {
    matched: true,
    songCompleted: true,
    allCompleted: false,
    nextSongIndex: songIndex + 1,
    nextStepIndex: 0,
  };
}
