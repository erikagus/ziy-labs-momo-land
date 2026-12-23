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

export type BubbleWashMascotId = "koko" | "lulu" | "momo";

export type BubbleWashTool = "sponge" | "shower" | "wand" | "duck";

export type BubbleWashPhase = "scrub" | "rinse" | "dance";

export interface BubbleWashRoundDef {
  id: BubbleWashMascotId;
  name: string;
  image: string;
}

export interface BubbleWashSessionState {
  mascotId: BubbleWashMascotId;
  phase: BubbleWashPhase;
  activeTool: BubbleWashTool;
  mudCleanPct: number;
  foamPct: number;
  rinsePct: number;
  removedGerms: number[];
}

export const BUBBLE_WASH_GERM_COUNT = 4;
export const BUBBLE_WASH_TARGET_MASCOTS = 2;

export const BUBBLE_WASH_ROUNDS: readonly BubbleWashRoundDef[] = [
  { id: "koko", name: "Koko", image: "./assets/koko-dino.png" },
  { id: "lulu", name: "Lulu", image: "./assets/lulu-elephant.png" },
  { id: "momo", name: "Momo", image: "./assets/momo-fullbody.png" },
];

export function createBubbleWashSession(
  mascotId: BubbleWashMascotId
): BubbleWashSessionState {
  return {
    mascotId,
    phase: "scrub",
    activeTool: "sponge",
    mudCleanPct: 0,
    foamPct: 0,
    rinsePct: 0,
    removedGerms: [],
  };
}

export function selectBubbleWashTool(
  state: BubbleWashSessionState,
  tool: BubbleWashTool
): BubbleWashSessionState {
  if (state.activeTool === tool) return state;
  return {
    ...state,
    activeTool: tool,
  };
}

export function applyBubbleWashScrub(
  state: BubbleWashSessionState,
  deltaPct: number,
  germIndex?: number
): BubbleWashSessionState {
  if (state.phase !== "scrub") return state;

  let removedGerms = state.removedGerms;
  if (
    typeof germIndex === "number" &&
    germIndex >= 0 &&
    germIndex < BUBBLE_WASH_GERM_COUNT &&
    !removedGerms.includes(germIndex)
  ) {
    removedGerms = [...removedGerms, germIndex];
  }

  const safeDelta = Math.max(0, deltaPct);
  const nextMudClean = Math.min(100, state.mudCleanPct + safeDelta);
  const nextFoam = Math.min(100, state.foamPct + safeDelta);

  if (nextMudClean >= 85) {
    return {
      ...state,
      phase: "rinse",
      activeTool: state.activeTool,
      mudCleanPct: 100,
      foamPct: 100,
      removedGerms: Array.from({ length: BUBBLE_WASH_GERM_COUNT }, (_, i) => i),
    };
  }

  if (
    nextMudClean === state.mudCleanPct &&
    nextFoam === state.foamPct &&
    removedGerms === state.removedGerms
  ) {
    return state;
  }

  return {
    ...state,
    mudCleanPct: nextMudClean,
    foamPct: nextFoam,
    removedGerms,
  };
}

export function applyBubbleWashRinse(
  state: BubbleWashSessionState,
  deltaPct: number
): BubbleWashSessionState {
  if (state.phase !== "rinse" || state.activeTool !== "shower" || deltaPct <= 0) {
    return state;
  }

  const nextRinse = Math.min(100, state.rinsePct + deltaPct);
  const nextFoam = Math.max(0, 100 - nextRinse);

  if (nextRinse >= 85) {
    return {
      ...state,
      phase: "dance",
      rinsePct: 100,
      foamPct: 0,
    };
  }

  return {
    ...state,
    rinsePct: nextRinse,
    foamPct: nextFoam,
  };
}

export function markMascotBathed(
  bathedIds: readonly BubbleWashMascotId[],
  mascotId: BubbleWashMascotId
): BubbleWashMascotId[] {
  if (bathedIds.includes(mascotId)) return [...bathedIds];
  return [...bathedIds, mascotId];
}

export function isBathGoalComplete(
  bathedIds: readonly BubbleWashMascotId[]
): boolean {
  return new Set(bathedIds).size >= BUBBLE_WASH_TARGET_MASCOTS;
}

export function getNextBathMascot(
  bathedIds: readonly BubbleWashMascotId[]
): BubbleWashMascotId | null {
  if (isBathGoalComplete(bathedIds)) return null;
  const next = BUBBLE_WASH_ROUNDS.find((round) => !bathedIds.includes(round.id));
  return next ? next.id : null;
}

export type BathMascotReaction = "none" | "tickle" | "splash" | "blow" | "bonk";

export type BathMascotMood =
  | "dirty"
  | "idle"
  | "tickle"
  | "splash"
  | "blow"
  | "bonk"
  | "dance";

export function resolveBathMascotMood(opts: {
  phase: BubbleWashPhase;
  mudCleanPct: number;
  reaction: BathMascotReaction;
}): BathMascotMood {
  if (opts.phase === "dance") return "dance";
  if (opts.reaction !== "none") return opts.reaction;
  if (opts.phase === "scrub" && opts.mudCleanPct < 35) return "dirty";
  return "idle";
}

const BATH_MASCOT_SPRITE_SETS: Partial<
  Record<BubbleWashMascotId, { base: string; sad: string; laugh: string }>
> = {
  koko: {
    base: "./assets/koko-dino.png",
    sad: "./assets/art/koko-bath-sad.png",
    laugh: "./assets/art/koko-bath-laugh.png",
  },
  lulu: {
    base: "./assets/lulu-elephant.png",
    sad: "./assets/art/lulu-bath-sad.png",
    laugh: "./assets/art/lulu-bath-laugh.png",
  },
};

export function getBathMascotSprite(
  mascotId: BubbleWashMascotId,
  mood: BathMascotMood
): string {
  const sprites = BATH_MASCOT_SPRITE_SETS[mascotId];
  if (!sprites) {
    return (
      BUBBLE_WASH_ROUNDS.find((round) => round.id === mascotId)?.image ??
      "./assets/momo-fullbody.png"
    );
  }
  if (mood === "dirty") return sprites.sad;
  if (mood === "tickle" || mood === "splash" || mood === "dance") {
    return sprites.laugh;
  }
  return sprites.base;
}
