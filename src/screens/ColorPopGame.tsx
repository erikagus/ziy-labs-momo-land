import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { GamePromptBanner } from "../components/GamePromptBanner";
import { GameTopBar } from "../components/GameTopBar";
import { GhostHandHint, useIdleHint } from "../components/GhostHandHint";
import { CheckIcon, StarIcon } from "../components/Icons";
import { ConfettiBurst, FloatingStarPop } from "../components/JuiceEffects";
import {
  playBoing,
  playBubblePop,
  playComboFanfare,
  speakId,
  speakRandomPraise,
  speakRandomRetry,
  unlockAudio,
} from "../utils/audio";
import { ColorDef, buildColorPopRounds } from "../utils/gameLogic";
import { impactLight, notifySuccess } from "../utils/haptics";

interface ColorPopGameProps {
  stars: number;
  onAddStars: (delta: number) => void;
  onBack: () => void;
  onOpenSettings: () => void;
  onComplete: () => void;
}

const BALLOON_POSITIONS = [
  { x: 0, delay: 0 },
  { x: 0, delay: 0.35 },
  { x: 0, delay: 0.7 },
  { x: 0, delay: 0.2 },
];

export const ColorPopGame: React.FC<ColorPopGameProps> = ({
  stars,
  onAddStars,
  onBack,
  onOpenSettings,
  onComplete,
}) => {
  const rounds = useMemo(() => buildColorPopRounds(5), []);
  const [roundIdx, setRoundIdx] = useState(0);
  const [solved, setSolved] = useState(false);
  const [wrongId, setWrongId] = useState<string | null>(null);
  const [burstKey, setBurstKey] = useState(0);

  const current = rounds[roundIdx];
  const showHint = useIdleHint(4800, !solved);
  const correctIdx = current.choices.findIndex((c) => c.id === current.target.id);

  useEffect(() => {
    speakId(current.target.label);
  }, [current.target.label, roundIdx]);

  const handlePick = (choice: ColorDef) => {
    if (solved) return;
    unlockAudio();

    if (choice.id === current.target.id) {
      setSolved(true);
      setBurstKey((k) => k + 1);
      playBubblePop(roundIdx + 1);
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
      }, 1200);
    } else {
      playBoing();
      void impactLight();
      setWrongId(choice.id);
      speakRandomRetry();
      window.setTimeout(() => setWrongId(null), 420);
    }
  };

  const hintX = correctIdx % 2 === 0 ? "28%" : "72%";
  const hintY = correctIdx < 2 ? "44%" : "72%";

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        backgroundColor: "#38BDF8",
        backgroundImage:
          'linear-gradient(180deg, rgba(14,165,233,0.42) 0%, rgba(186,230,253,0.28) 55%, rgba(254,249,195,0.45) 100%), url("./assets/bg-balon-empty.jpg")',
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
        title="BALON WARNA"
        titleColor="#FFE14D"
        titleShadow="#0C4A6E"
        onBack={onBack}
        onOpenSettings={onOpenSettings}
      />

      {/* Round progress stars */}
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          gap: 8,
          padding: "2px 0 6px",
          zIndex: 10,
        }}
      >
        {rounds.map((r, idx) => (
          <motion.div
            key={r.target.id}
            animate={idx === roundIdx ? { scale: [1, 1.18, 1] } : undefined}
            transition={{ duration: 1.4, repeat: Infinity }}
          >
            <StarIcon
              size={22}
              color={idx < roundIdx || (idx === roundIdx && solved) ? "#FACC15" : "rgba(255,255,255,0.55)"}
              strokeColor="#0C4A6E"
            />
          </motion.div>
        ))}
      </div>

      <GamePromptBanner
        text={`Ketuk warna ${current.target.label}!`}
        theme="sky"
        badgeText={`${roundIdx + 1}/${rounds.length}`}
        onSpeak={() => speakId(current.target.label)}
      />

      {/* Target color swatch pill */}
      <div style={{ display: "flex", justifyContent: "center", padding: "4px 16px 0", zIndex: 10 }}>
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            padding: "6px 14px",
            borderRadius: 999,
            backgroundColor: "rgba(255,255,255,0.92)",
            border: "3px solid #FFFFFF",
            boxShadow: "0 4px 0 rgba(12,74,110,0.28)",
          }}
        >
          <span
            style={{
              width: 22,
              height: 22,
              borderRadius: 999,
              background: `linear-gradient(180deg, ${current.target.fill} 0%, ${current.target.shade} 100%)`,
              border: "2.5px solid #FFFFFF",
              boxShadow: `0 2px 0 ${current.target.lip}`,
            }}
          />
          <span
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 900,
              fontSize: 13,
              color: "#0C4A6E",
            }}
          >
            Cari balon {current.target.label}
          </span>
        </div>
      </div>

      {/* 2x2 Floating Glossy Candy Balloons */}
      <div
        style={{
          flex: 1,
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gridTemplateRows: "1fr 1fr",
          gap: 14,
          padding: "14px 20px 26px",
          alignItems: "center",
          justifyItems: "center",
          zIndex: 10,
        }}
      >
        {current.choices.map((choice, idx) => {
          const isTarget = choice.id === current.target.id;
          const isWrong = wrongId === choice.id;
          const isPopped = solved && isTarget;

          return (
            <motion.button
              key={`${roundIdx}-${choice.id}`}
              initial={{ scale: 0.7, opacity: 0 }}
              animate={
                isPopped
                  ? { scale: [1, 1.28, 0.9], opacity: [1, 1, 0.95] }
                  : isWrong
                    ? { x: [-8, 8, -6, 6, 0], scale: 0.96, opacity: 1 }
                    : { scale: 1, opacity: 1, y: [0, -8, 0] }
              }
              transition={
                isPopped
                  ? { duration: 0.45 }
                  : isWrong
                    ? { duration: 0.35 }
                    : {
                        scale: { type: "spring", stiffness: 320, damping: 18 },
                        y: {
                          duration: 2.3 + idx * 0.2,
                          delay: BALLOON_POSITIONS[idx].delay,
                          repeat: Infinity,
                          ease: "easeInOut",
                        },
                      }
              }
              whileTap={{ scale: 0.9 }}
              aria-label={`Balon ${choice.label}`}
              onPointerDown={() => handlePick(choice)}
              style={{
                position: "relative",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                width: "100%",
                height: "100%",
                minHeight: 170,
              }}
            >
              <svg width="122" height="148" viewBox="0 0 122 148" fill="none">
                {/* Wavy string */}
                <path
                  d="M61 112 C54 122, 68 130, 60 144"
                  stroke="#FFFFFF"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  opacity="0.92"
                />
                {/* Balloon knot */}
                <path d="M55 106 L67 106 L64 114 L58 114 Z" fill={choice.shade} stroke="#FFFFFF" strokeWidth="2.5" />
                {/* Balloon body */}
                <defs>
                  <linearGradient id={`bal-grad-${choice.id}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={choice.fill} />
                    <stop offset="100%" stopColor={choice.shade} />
                  </linearGradient>
                </defs>
                <ellipse
                  cx="61"
                  cy="58"
                  rx="46"
                  ry="50"
                  fill={`url(#bal-grad-${choice.id})`}
                  stroke="#FFFFFF"
                  strokeWidth="5"
                />
                {/* Glossy highlight */}
                <path
                  d="M36 44 C36 28, 48 18, 60 18"
                  stroke="#FFFFFF"
                  strokeWidth="7"
                  strokeLinecap="round"
                  opacity="0.58"
                />
                <circle cx="38" cy="59" r="5" fill="#FFFFFF" opacity="0.5" />
              </svg>

              {/* Color label pill */}
              <div
                style={{
                  marginTop: -6,
                  padding: "4px 14px",
                  borderRadius: 999,
                  backgroundColor: "#FFFFFF",
                  border: `3px solid ${choice.shade}`,
                  boxShadow: `0 3px 0 ${choice.lip}`,
                  fontFamily: "var(--font-display)",
                  fontWeight: 900,
                  fontSize: 13,
                  color: choice.textDark ? "#78350F" : choice.lip,
                }}
              >
                {choice.label}
              </div>

              {isPopped && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  style={{
                    position: "absolute",
                    top: 38,
                    width: 48,
                    height: 48,
                    borderRadius: 999,
                    backgroundColor: "#22C55E",
                    border: "4px solid #FFFFFF",
                    boxShadow: "0 4px 0 #14532D",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <CheckIcon size={26} color="#FFFFFF" />
                </motion.div>
              )}
            </motion.button>
          );
        })}
      </div>

      <GhostHandHint visible={showHint} x={hintX} y={hintY} />
    </div>
  );
};
