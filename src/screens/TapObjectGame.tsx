import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ART_REGISTRY, ArtItemId, ItemArt } from "../components/GameIllustrations";
import { BannerTheme, GamePromptBanner } from "../components/GamePromptBanner";
import { GameTopBar } from "../components/GameTopBar";
import { GhostHandHint, useIdleHint } from "../components/GhostHandHint";
import { CheckIcon, StarIcon } from "../components/Icons";
import { ConfettiBurst, FloatingStarPop } from "../components/JuiceEffects";
import { playBoing, playComboFanfare, speakId, speakRandomPraise, speakRandomRetry, unlockAudio } from "../utils/audio";
import { impactLight, notifySuccess } from "../utils/haptics";

interface TapObjectGameProps {
  stars: number;
  level?: number | null;
  onAddStars: (delta: number) => void;
  onBack: () => void;
  onOpenSettings: () => void;
  onComplete: () => void;
}

interface ThemePool {
  bg: string;
  bgImage?: string;
  bannerTheme: BannerTheme;
  trackColor: string;
  cardShadow: string;
  hostImg: string;
  hostLine: (label: string) => string;
  items: ArtItemId[];
}

const THEME_POOLS: ThemePool[] = [
  {
    bg: "#6D28D9",
    bgImage: 'url("./assets/art/bg-quiz-purple.png")',
    bannerTheme: "lavender",
    trackColor: "#3B0764",
    cardShadow: "#4C1D95",
    hostImg: "./assets/art/momo-quiz-curious.png",
    hostLine: (label) => `Yang mana ya ${label}?`,
    items: ["plane", "star", "rocket", "backpack", "ball", "sun"],
  },
  {
    bg: "#E11D48",
    bgImage:
      'linear-gradient(180deg, rgba(225,29,72,0.38) 0%, rgba(159,18,57,0.44) 100%), url("./assets/art/bg-count-orchard.png")',
    bannerTheme: "rose",
    trackColor: "#881337",
    cardShadow: "#881337",
    hostImg: "./assets/art/piko-island-tebak.png",
    hostLine: (label) => `Mana buah ${label}?`,
    items: ["apple", "banana", "strawberry", "watermelon", "icecream"],
  },
  {
    bg: "#2563EB",
    bgImage:
      'linear-gradient(180deg, rgba(37,99,235,0.32) 0%, rgba(30,58,138,0.4) 100%), url("./assets/bg-balon-empty.jpg")',
    bannerTheme: "sky",
    trackColor: "#1E3A8A",
    cardShadow: "#1E3A8A",
    hostImg: "./assets/art/koko-island-main.png",
    hostLine: (label) => `Ayo ketuk ${label}!`,
    items: ["car", "train", "plane", "rocket", "balloon"],
  },
  {
    bg: "#7C3AED",
    bgImage:
      'linear-gradient(180deg, rgba(109,40,217,0.34) 0%, rgba(59,7,100,0.42) 100%), url("./assets/art/bg-home-kingdom.png")',
    bannerTheme: "lavender",
    trackColor: "#4C1D95",
    cardShadow: "#3B0764",
    hostImg: "./assets/art/lulu-island-mewarnai.png",
    hostLine: (label) => `Cari gambar ${label} yuk!`,
    items: ["rainbow", "crown", "giftbox", "basket", "monkey", "fish", "penguin", "bird"],
  },
];

interface RoundData {
  pool: ThemePool;
  target: ArtItemId;
  label: string;
  options: ArtItemId[];
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const ALL_QUIZ_ITEMS: ArtItemId[] = [
  "plane",
  "star",
  "rocket",
  "backpack",
  "apple",
  "banana",
  "strawberry",
  "watermelon",
  "car",
  "train",
  "ball",
  "icecream",
  "sun",
  "rainbow",
  "crown",
  "giftbox",
  "basket",
  "balloon",
  "monkey",
  "fish",
  "penguin",
  "bird",
];

function buildRounds(isSuper: boolean): RoundData[] {
  const chosenPools = isSuper
    ? [
        THEME_POOLS[0],
        THEME_POOLS[1],
        THEME_POOLS[2],
        THEME_POOLS[3],
        THEME_POOLS[Math.floor(Math.random() * THEME_POOLS.length)],
        THEME_POOLS[Math.floor(Math.random() * THEME_POOLS.length)],
      ]
    : [
        THEME_POOLS[0],
        THEME_POOLS[1],
        THEME_POOLS[2],
        THEME_POOLS[3],
        THEME_POOLS[Math.floor(Math.random() * THEME_POOLS.length)],
      ];
  const usedTargets = new Set<ArtItemId>();

  return chosenPools.map((pool) => {
    const availTargets = (isSuper ? ALL_QUIZ_ITEMS : pool.items).filter((i) => !usedTargets.has(i));
    const target = availTargets[Math.floor(Math.random() * availTargets.length)] ?? pool.items[0];
    usedTargets.add(target);

    const samePoolDistractors = shuffle(pool.items.filter((i) => i !== target));
    const extraDistractors = shuffle(ALL_QUIZ_ITEMS.filter((i) => i !== target && !samePoolDistractors.includes(i)));
    const distractors = isSuper
      ? extraDistractors.slice(0, 3)
      : [...samePoolDistractors, ...extraDistractors].slice(0, 3);
    const options = shuffle([target, ...distractors]);

    return {
      pool,
      target,
      label: ART_REGISTRY[target].label,
      options,
    };
  });
}

const PILL_PALETTES = [
  { bg: "#DBEAFE", text: "#1E40AF" },
  { bg: "#FEF3C7", text: "#B45309" },
  { bg: "#DCFCE7", text: "#166534" },
  { bg: "#FFE4E6", text: "#9F1239" },
];

export const TapObjectGame: React.FC<TapObjectGameProps> = ({
  stars,
  level = null,
  onAddStars,
  onBack,
  onOpenSettings,
  onComplete,
}) => {
  const isSuper = level === 8;
  const rounds = useMemo(() => buildRounds(isSuper), [isSuper]);
  const [roundIdx, setRoundIdx] = useState(0);
  const [solved, setSolved] = useState(false);
  const [wrongId, setWrongId] = useState<ArtItemId | null>(null);
  const [burstKey, setBurstKey] = useState(0);
  const showHint = useIdleHint(4800, !solved);

  const current = rounds[roundIdx];
  const { pool } = current;

  useEffect(() => {
    speakId(`Ketuk gambar ${current.label} yuk!`);
  }, [current.label, roundIdx]);

  const handleOptionTap = (item: ArtItemId) => {
    if (solved) return;
    unlockAudio();

    if (item === current.target) {
      setSolved(true);
      setBurstKey((k) => k + 1);
      playComboFanfare(roundIdx + 1);
      void notifySuccess();
      onAddStars(2);
      speakRandomPraise();

      window.setTimeout(() => {
        if (roundIdx + 1 >= rounds.length) {
          onComplete();
        } else {
          setRoundIdx((r) => r + 1);
          setSolved(false);
        }
      }, 1350);
    } else {
      playBoing();
      void impactLight();
      setWrongId(item);
      speakRandomRetry();
      window.setTimeout(() => setWrongId(null), 440);
    }
  };

  const targetIndex = current.options.indexOf(current.target);
  const hintX = targetIndex % 2 === 0 ? "27%" : "73%";
  const hintY = targetIndex < 2 ? "47%" : "70%";
  const progressPct = Math.round(((roundIdx + (solved ? 1 : 0.3)) / rounds.length) * 100);

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        backgroundColor: pool.bg,
        backgroundImage:
          pool.bgImage ??
          (pool.bannerTheme === "rose"
            ? "linear-gradient(180deg, #FB7185 0%, #E11D48 58%, #9F1239 100%)"
            : pool.bannerTheme === "sky"
              ? "linear-gradient(180deg, #38BDF8 0%, #2563EB 58%, #1E3A8A 100%)"
              : "linear-gradient(180deg, #A855F7 0%, #7C3AED 55%, #4C1D95 100%)"),
        backgroundSize: "cover",
        backgroundPosition: "center",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
    >
      <ConfettiBurst triggerKey={burstKey} count={24} originY="52%" />
      <FloatingStarPop burstKey={burstKey} text="+2" />

      <GameTopBar
        stars={stars}
        title={isSuper ? "TEBAK SUPER" : undefined}
        titleColor={isSuper ? "#FFE14D" : undefined}
        titleShadow={isSuper ? "#3B0764" : undefined}
        onBack={onBack}
        onOpenSettings={onOpenSettings}
      />

      {/* Sugar Rush Progress Bar */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "2px 20px 8px", zIndex: 15 }}>
        <div
          style={{
            flex: 1,
            height: 22,
            padding: 3,
            borderRadius: 999,
            backgroundColor: pool.trackColor,
            border: "3px solid #FFFFFF",
            boxShadow: "0 3px 0 rgba(0,0,0,0.22)",
            overflow: "hidden",
          }}
        >
          <motion.div
            animate={{ width: `${progressPct}%` }}
            transition={{ type: "spring", stiffness: 260, damping: 22 }}
            style={{
              height: "100%",
              borderRadius: 999,
              background: "linear-gradient(180deg, #FDE047 0%, #F59E0B 100%)",
            }}
          />
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 4,
            padding: "4px 10px",
            borderRadius: 999,
            backgroundColor: "#FFFFFF",
            border: "2.5px solid #FDE047",
          }}
        >
          <StarIcon size={14} color="#F59E0B" />
          <span
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 900,
              fontSize: 13,
              color: pool.cardShadow,
            }}
          >
            {roundIdx + 1}/{rounds.length}
          </span>
        </div>
      </div>

      <GamePromptBanner
        text={`Ketuk "${current.label}"`}
        theme={pool.bannerTheme}
        onSpeak={() => {
          unlockAudio();
          speakId(`Ketuk gambar ${current.label} yuk!`);
        }}
      />

      {/* 2x2 Chunky White 3D Picture Cards */}
      <div
        style={{
          position: "relative",
          flex: 1,
          padding: "4px 20px 6px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 14,
          zIndex: 10,
        }}
      >
        {[0, 2].map((rowStart) => (
          <div key={rowStart} style={{ display: "flex", gap: 14, flex: 1, maxHeight: 184 }}>
            {current.options.slice(rowStart, rowStart + 2).map((opt, idxOffset) => {
              const idx = rowStart + idxOffset;
              const isCorrect = solved && opt === current.target;
              const isWrong = wrongId === opt;
              const badge = PILL_PALETTES[idx % PILL_PALETTES.length];

              return (
                <motion.button
                  key={`${roundIdx}-${opt}`}
                  initial={{ scale: 0.72, opacity: 0, y: 16 }}
                  animate={
                    isWrong
                      ? { x: [-9, 9, -6, 6, 0], scale: 0.96, opacity: 1, y: 0 }
                      : isCorrect
                        ? { scale: [1, 1.09, 1.04], rotate: [0, -3, 3, 0], opacity: 1, y: 0 }
                        : { scale: 1, opacity: 1, x: 0, y: 0 }
                  }
                  whileTap={{ scale: 0.9, y: 5 }}
                  transition={{
                    duration: isWrong || isCorrect ? 0.36 : 0.32,
                    delay: isWrong || isCorrect ? 0 : idx * 0.05,
                  }}
                  aria-label={ART_REGISTRY[opt].label}
                  onPointerDown={() => handleOptionTap(opt)}
                  style={{
                    position: "relative",
                    flex: 1,
                    borderRadius: 26,
                    backgroundColor: isCorrect ? "#ECFDF5" : "#FFFFFF",
                    border: isCorrect ? "4px solid #4ADE80" : "4px solid #FFFFFF",
                    boxShadow: isCorrect
                      ? "0 7px 0 #16A34A, 0 0 0 4px #FDE047"
                      : `0 7px 0 ${pool.cardShadow}, 0 12px 20px rgba(18,21,31,0.2)`,
                    padding: "12px 10px 10px",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 6,
                  }}
                >
                  <div
                    style={{
                      width: "100%",
                      flex: 1,
                      borderRadius: 16,
                      overflow: "hidden",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <ItemArt id={opt} width="100%" height="100%" borderRadius={16} />
                  </div>

                  <div
                    style={{
                      padding: "3px 14px",
                      borderRadius: 999,
                      backgroundColor: badge.bg,
                      fontFamily: "var(--font-display)",
                      fontWeight: 900,
                      fontSize: 13,
                      color: badge.text,
                    }}
                  >
                    {ART_REGISTRY[opt].label}
                  </div>

                  <AnimatePresence>
                    {isCorrect && (
                      <motion.div
                        initial={{ scale: 0, rotate: -30 }}
                        animate={{ scale: 1, rotate: 0 }}
                        exit={{ scale: 0 }}
                        style={{
                          position: "absolute",
                          top: 8,
                          right: 8,
                          width: 32,
                          height: 32,
                          borderRadius: 999,
                          backgroundColor: "#22C55E",
                          border: "3px solid #FFFFFF",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <CheckIcon size={17} color="#FFFFFF" />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.button>
              );
            })}
          </div>
        ))}

        <GhostHandHint visible={showHint} x={hintX} y={hintY} />
      </div>

      {/* Bottom Expressive Mascot Host Cheer Strip */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 10,
          padding: "4px 20px 16px",
          zIndex: 12,
        }}
      >
        <motion.img
          key={pool.hostImg}
          src={pool.hostImg}
          alt="Maskot"
          animate={solved ? { y: [0, -14, 0], scale: [1, 1.15, 1] } : { y: [0, -4, 0] }}
          transition={{ duration: solved ? 0.45 : 2, repeat: solved ? 1 : Infinity }}
          style={{ width: 70, height: 70, objectFit: "contain" }}
        />
        <div
          style={{
            padding: "9px 16px",
            borderRadius: 999,
            backgroundColor: "rgba(255,255,255,0.95)",
            border: "3px solid #FFFFFF",
            boxShadow: `0 4px 0 ${pool.cardShadow}`,
            fontFamily: "var(--font-display)",
            fontWeight: 900,
            fontSize: 13,
            color: pool.cardShadow,
          }}
        >
          {solved ? `Hore! Betul ${current.label}!` : pool.hostLine(current.label)}
        </div>
      </div>
    </div>
  );
};
