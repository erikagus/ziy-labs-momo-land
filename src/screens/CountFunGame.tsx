import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ART_REGISTRY, ArtItemId, ItemArt } from "../components/GameIllustrations";
import { GamePromptBanner } from "../components/GamePromptBanner";
import { GameTopBar } from "../components/GameTopBar";
import { GhostHandHint, useIdleHint } from "../components/GhostHandHint";
import { CheckIcon, StarIcon } from "../components/Icons";
import { ConfettiBurst, FloatingStarPop, GlossBar } from "../components/JuiceEffects";
import {
  playBoing,
  playBubblePop,
  playComboFanfare,
  speakId,
  speakRandomPraise,
  unlockAudio,
} from "../utils/audio";
import { impactLight, notifySuccess } from "../utils/haptics";

interface CountFunGameProps {
  stars: number;
  level?: number | null;
  onAddStars: (delta: number) => void;
  onBack: () => void;
  onOpenSettings: () => void;
  onComplete: () => void;
}

interface CountRound {
  item: ArtItemId;
  count: number;
  choices: number[];
}

const COUNT_WORDS = ["", "Satu!", "Dua!", "Tiga!", "Empat!", "Lima!"];
const COUNT_ITEMS: ArtItemId[] = [
  "apple",
  "banana",
  "strawberry",
  "star",
  "balloon",
  "icecream",
  "ball",
];
const SPACE_COUNT_ITEMS: ArtItemId[] = ["star", "rocket", "sun", "crown", "balloon"];

const CHOICE_GRADIENTS = [
  { grad: "linear-gradient(180deg, #60A5FA 0%, #2563EB 100%)", lip: "#1E3A8A" },
  { grad: "linear-gradient(180deg, #4ADE80 0%, #16A34A 100%)", lip: "#15803D" },
  { grad: "linear-gradient(180deg, #FB7185 0%, #E11D48 100%)", lip: "#9F1239" },
];

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildRounds(isSpaceTheme: boolean): CountRound[] {
  const counts = shuffle([1, 2, 3, 4, 5]);
  const pool = isSpaceTheme ? SPACE_COUNT_ITEMS : COUNT_ITEMS;
  const items = shuffle(pool).slice(0, 5);

  return counts.map((targetCount, idx) => {
    const distractors = shuffle([1, 2, 3, 4, 5].filter((n) => n !== targetCount)).slice(0, 2);
    const choices = [targetCount, ...distractors].sort((a, b) => a - b);
    return {
      item: items[idx],
      count: targetCount,
      choices,
    };
  });
}

export const CountFunGame: React.FC<CountFunGameProps> = ({
  stars,
  level = null,
  onAddStars,
  onBack,
  onOpenSettings,
  onComplete,
}) => {
  const isSpaceTheme = level === 9;
  const rounds = useMemo(() => buildRounds(isSpaceTheme), [isSpaceTheme]);
  const [roundIdx, setRoundIdx] = useState(0);
  const [countedIdx, setCountedIdx] = useState<number[]>([]);
  const [solved, setSolved] = useState(false);
  const [wrongChoice, setWrongChoice] = useState<number | null>(null);
  const [burstKey, setBurstKey] = useState(0);
  const showHint = useIdleHint(4800, !solved);

  const current = rounds[roundIdx];
  const label = ART_REGISTRY[current.item].label;

  useEffect(() => {
    setCountedIdx([]);
    speakId("Ayo hitung ada berapa gambarnya!");
  }, [roundIdx]);

  const handleItemTap = (idx: number) => {
    if (solved) return;
    unlockAudio();
    void impactLight();

    if (!countedIdx.includes(idx)) {
      const next = [...countedIdx, idx];
      setCountedIdx(next);
      playBubblePop(next.length);
      speakId(COUNT_WORDS[Math.min(5, next.length)]);
    } else {
      playBubblePop(idx);
    }
  };

  const handleNumberPick = (num: number) => {
    if (solved) return;
    unlockAudio();

    if (num === current.count) {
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
      setWrongChoice(num);
      speakId("Ayo hitung pelan-pelan lagi yuk!");
      window.setTimeout(() => setWrongChoice(null), 460);
    }
  };

  const correctBtnIdx = current.choices.indexOf(current.count);
  const hintX = correctBtnIdx === 0 ? "19%" : correctBtnIdx === 1 ? "50%" : "81%";
  const progressPct = Math.round(((roundIdx + (solved ? 1 : 0.25)) / rounds.length) * 100);

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        backgroundColor: isSpaceTheme ? "#4C1D95" : "#38BDF8",
        backgroundImage: isSpaceTheme
          ? 'url("./assets/art/bg-space-galaxy.png")'
          : 'url("./assets/art/bg-count-orchard.png")',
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
        title={isSpaceTheme ? "HITUNG BINTANG" : "BERHITUNG"}
        titleColor="#FFE14D"
        titleShadow={isSpaceTheme ? "#3B0764" : "#1E1B4B"}
        onBack={onBack}
        onOpenSettings={onOpenSettings}
      />

      {/* Progress Bar */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "2px 20px 8px", zIndex: 15 }}>
        <div
          style={{
            flex: 1,
            height: 22,
            padding: 3,
            borderRadius: 999,
            backgroundColor: isSpaceTheme ? "#3B0764" : "#0369A1",
            border: "3px solid #FFFFFF",
            boxShadow: "0 3px 0 rgba(0,0,0,0.18)",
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
              color: "#0369A1",
            }}
          >
            {roundIdx + 1}/{rounds.length}
          </span>
        </div>
      </div>

      <GamePromptBanner
        text={`Hitung ${label}nya!`}
        theme={isSpaceTheme ? "lavender" : "cream"}
        onSpeak={() => {
          unlockAudio();
          speakId("Ayo hitung ada berapa gambarnya!");
        }}
      />

      {/* Glossy White Counting Tray */}
      <div
        style={{
          flex: 1,
          padding: "4px 20px 10px",
          display: "flex",
          zIndex: 10,
        }}
      >
        <div
          style={{
            flex: 1,
            borderRadius: 30,
            backgroundColor: "rgba(255, 255, 255, 0.94)",
            border: "4px solid #FFFFFF",
            boxShadow: isSpaceTheme
              ? "0 8px 0 #4C1D95, 0 14px 24px rgba(18, 21, 31, 0.28)"
              : "0 8px 0 #0284C7, 0 14px 24px rgba(18, 21, 31, 0.16)",
            padding: 18,
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            alignContent: "center",
            justifyContent: "center",
            gap: 16,
          }}
        >
          {Array.from({ length: current.count }).map((_, idx) => {
            const tapOrder = countedIdx.indexOf(idx) + 1;
            const isCounted = tapOrder > 0;
            return (
              <motion.button
                key={`${roundIdx}-${idx}`}
                initial={{ scale: 0, rotate: -10 }}
                animate={{
                  scale: isCounted ? [1, 1.14, 1.05] : 1,
                  y: [0, -5, 0],
                  rotate: 0,
                }}
                whileTap={{ scale: 0.88 }}
                transition={{
                  scale: { duration: 0.25 },
                  y: { duration: 2.1, delay: idx * 0.18, repeat: Infinity, ease: "easeInOut" },
                }}
                aria-label={`${label} ${idx + 1}`}
                onPointerDown={() => handleItemTap(idx)}
                style={{
                  position: "relative",
                  padding: 6,
                  borderRadius: 22,
                  backgroundColor: isCounted ? "#FEF9C3" : "#F8FAFC",
                  border: isCounted ? "3.5px solid #F59E0B" : "3px solid #E2E8F0",
                  boxShadow: isCounted ? "0 5px 0 #D97706" : "0 4px 0 #CBD5E1",
                }}
              >
                <ItemArt id={current.item} size={90} borderRadius={16} />
                {isCounted && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    style={{
                      position: "absolute",
                      top: -10,
                      right: -10,
                      width: 30,
                      height: 30,
                      borderRadius: 999,
                      backgroundColor: "#22C55E",
                      border: "3px solid #FFFFFF",
                      boxShadow: "0 3px 0 #15803D",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontFamily: "var(--font-display)",
                      fontWeight: 900,
                      fontSize: 14,
                      color: "#FFFFFF",
                    }}
                  >
                    {tapOrder}
                  </motion.div>
                )}
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* 3 Big Sugar-Block Glossy Number Choices */}
      <div style={{ position: "relative", display: "flex", gap: 14, padding: "4px 20px 8px", zIndex: 14 }}>
        {current.choices.map((num, idx) => {
          const palette = CHOICE_GRADIENTS[idx % CHOICE_GRADIENTS.length];
          const isCorrect = solved && num === current.count;
          const isWrong = wrongChoice === num;

          return (
            <motion.button
              key={`${roundIdx}-num-${num}`}
              whileTap={{ scale: 0.9, y: 5 }}
              animate={
                isWrong
                  ? { x: [-8, 8, -5, 5, 0] }
                  : isCorrect
                    ? { scale: [1, 1.12, 1.05] }
                    : { scale: 1, x: 0 }
              }
              transition={{ duration: 0.35 }}
              aria-label={`Angka ${num}`}
              onPointerDown={() => handleNumberPick(num)}
              style={{
                position: "relative",
                flex: 1,
                height: 78,
                borderRadius: 24,
                background: palette.grad,
                border: isCorrect ? "4.5px solid #FDE047" : "4px solid #FFFFFF",
                boxShadow: isCorrect
                  ? `0 7px 0 ${palette.lip}, 0 0 0 4px #FFFFFF`
                  : `0 7px 0 ${palette.lip}, 0 10px 18px rgba(18, 21, 31, 0.22)`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                overflow: "hidden",
              }}
            >
              <GlossBar insetX={12} top={4} height={10} opacity={0.45} />
              <span
                className="titan-clean"
                style={{
                  fontSize: 38,
                  color: "#FFFFFF",
                  textShadow: `0 3px 0 ${palette.lip}`,
                  position: "relative",
                }}
              >
                {num}
              </span>
              {isCorrect && (
                <div
                  style={{
                    position: "absolute",
                    top: 6,
                    right: 6,
                    width: 24,
                    height: 24,
                    borderRadius: 999,
                    backgroundColor: "#22C55E",
                    border: "2.5px solid #FFFFFF",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <CheckIcon size={13} color="#FFFFFF" />
                </div>
              )}
            </motion.button>
          );
        })}

        <GhostHandHint visible={showHint} x={hintX} y="-12%" />
      </div>

      {/* Bottom Piko Cheer Strip */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 10,
          padding: "2px 20px 16px",
          zIndex: 12,
        }}
      >
        <motion.img
          src="./assets/art/piko-island-tebak.png"
          alt="Piko"
          animate={solved ? { y: [0, -14, 0], scale: [1, 1.15, 1] } : { y: [0, -4, 0] }}
          transition={{ duration: solved ? 0.45 : 2, repeat: solved ? 1 : Infinity }}
          style={{ width: 66, height: 66, objectFit: "contain" }}
        />
        <div
          style={{
            padding: "9px 16px",
            borderRadius: 999,
            backgroundColor: "rgba(255,255,255,0.95)",
            border: "3px solid #FDE68A",
            boxShadow: "0 4px 0 #0284C7",
            fontFamily: "var(--font-display)",
            fontWeight: 900,
            fontSize: 13,
            color: "#0369A1",
          }}
        >
          {solved ? `Hore! Ada ${current.count} ${label}!` : "Tap gambarnya lalu pilih angkanya!"}
        </div>
      </div>
    </div>
  );
};
