import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ART_REGISTRY, ItemArt } from "../components/GameIllustrations";
import { GamePromptBanner } from "../components/GamePromptBanner";
import { GameTopBar } from "../components/GameTopBar";
import { CandyGlint } from "../components/GameUI";
import { GhostHandHint, useIdleHint } from "../components/GhostHandHint";
import { CheckIcon, StarIcon } from "../components/Icons";
import { ConfettiBurst, FloatingStarPop, GlossBar } from "../components/JuiceEffects";
import {
  playBoing,
  playComboFanfare,
  speakId,
  speakRandomPraise,
  speakRandomRetry,
  unlockAudio,
} from "../utils/audio";
import { SilhouetteItemId, buildShadowMatchRounds } from "../utils/gameLogic";
import { impactLight, notifySuccess } from "../utils/haptics";

interface ShadowMatchGameProps {
  stars: number;
  level?: number | null;
  onAddStars: (delta: number) => void;
  onBack: () => void;
  onOpenSettings: () => void;
  onComplete: () => void;
}

export const ShadowMatchGame: React.FC<ShadowMatchGameProps> = ({
  stars,
  level = null,
  onAddStars,
  onBack,
  onOpenSettings,
  onComplete,
}) => {
  const isFinale = level === 15;
  const rounds = useMemo(() => buildShadowMatchRounds(isFinale ? 6 : 5), [isFinale]);
  const [roundIdx, setRoundIdx] = useState(0);
  const [solved, setSolved] = useState(false);
  const [wrongId, setWrongId] = useState<SilhouetteItemId | null>(null);
  const [burstKey, setBurstKey] = useState(0);

  const current = rounds[roundIdx];
  const targetMeta = ART_REGISTRY[current.target];
  const showHint = useIdleHint(4800, !solved);
  const correctIdx = current.options.findIndex((o) => o === current.target);

  useEffect(() => {
    speakId("Ayo tebak gambar!");
  }, [roundIdx]);

  const handlePick = (optionId: SilhouetteItemId) => {
    if (solved) return;
    unlockAudio();

    if (optionId === current.target) {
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
      setWrongId(optionId);
      speakRandomRetry();
      window.setTimeout(() => setWrongId(null), 420);
    }
  };

  const hintX = correctIdx % 2 === 0 ? "27%" : "73%";
  const hintY = correctIdx < 2 ? "63%" : "84%";

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        backgroundColor: isFinale ? "#065F46" : "#4C1D95",
        backgroundImage: isFinale
          ? 'linear-gradient(180deg, rgba(6,78,59,0.42) 0%, rgba(5,150,105,0.24) 55%, rgba(180,83,9,0.34) 100%), url("./assets/art/bg-dino-island.webp")'
          : 'linear-gradient(180deg, rgba(30,27,75,0.28) 0%, rgba(76,29,149,0.22) 100%), url("./assets/art/bg-quiz-purple.webp")',
        backgroundSize: "cover",
        backgroundPosition: "center",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
    >
      <ConfettiBurst triggerKey={burstKey} count={24} originY="40%" />
      <FloatingStarPop burstKey={burstKey} text="+2" />

      <GameTopBar
        stars={stars}
        title={isFinale ? "MISTERI DINO" : "TEBAK BAYANGAN"}
        titleColor="#FFE14D"
        titleShadow={isFinale ? "#064E3B" : "#1E1B4B"}
        onBack={onBack}
        onOpenSettings={onOpenSettings}
      />

      {/* Progress stars */}
      <div style={{ display: "flex", justifyContent: "center", gap: 6, padding: "0 0 6px", zIndex: 10 }}>
        {rounds.map((r, idx) => (
          <StarIcon
            key={`${r.target}-${idx}`}
            size={20}
            color={idx < roundIdx || (idx === roundIdx && solved) ? "#FACC15" : "rgba(255,255,255,0.4)"}
            strokeColor="#1E1B4B"
          />
        ))}
      </div>

      <GamePromptBanner
        text={solved ? `Itu ${targetMeta.label}!` : "Bayangan siapa ini?"}
        theme={isFinale ? "cream" : "lavender"}
        badgeText={`${roundIdx + 1}/${rounds.length}`}
        onSpeak={() => speakId("Ayo tebak gambar!")}
      />

      {/* Mystery Silhouette Spotlight Stage */}
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          padding: "8px 20px 6px",
          zIndex: 10,
        }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={`${roundIdx}-${current.target}`}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.85, opacity: 0 }}
            transition={{ type: "spring", stiffness: 320, damping: 20 }}
            style={{
              position: "relative",
              width: 192,
              height: 184,
              borderRadius: 34,
              background: isFinale
                ? "radial-gradient(circle at 50% 35%, #FEF9C3 0%, #FDE68A 70%, #F59E0B 100%)"
                : "radial-gradient(circle at 50% 35%, #FFFFFF 0%, #EDE9FE 72%, #C4B5FD 100%)",
              border: solved ? "5px solid #4ADE80" : "5px solid #FFFFFF",
              boxShadow: isFinale
                ? "0 8px 0 #064E3B, 0 14px 28px rgba(0,0,0,0.28)"
                : "0 8px 0 #1E1B4B, 0 14px 28px rgba(0,0,0,0.32)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              overflow: "hidden",
            }}
          >
            <GlossBar insetX={24} top={6} height={11} opacity={0.55} />
            <motion.img
              src={targetMeta.src}
              alt={solved ? targetMeta.label : "Bayangan misteri"}
              animate={solved ? { scale: [1, 1.18, 1], rotate: [0, -6, 6, 0] } : { scale: 1 }}
              transition={{ duration: 0.5 }}
              style={{
                width: 128,
                height: 128,
                marginBottom: solved ? 0 : 18,
                objectFit: "contain",
                filter: solved
                  ? "drop-shadow(0 8px 14px rgba(15,23,42,0.22))"
                  : "brightness(0) drop-shadow(0 6px 12px rgba(0,0,0,0.28))",
                transition: "filter 0.35s ease, margin-bottom 0.25s ease",
              }}
            />
            {!solved && (
              <div
                style={{
                  position: "absolute",
                  bottom: 8,
                  padding: "2px 10px",
                  borderRadius: 999,
                  backgroundColor: isFinale ? "#065F46" : "#4C1D95",
                  fontFamily: "var(--font-display)",
                  fontWeight: 900,
                  fontSize: 11,
                  color: "#FFFFFF",
                }}
              >
                SIAPA YA?
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* 2x2 Full-Color Choice Cards */}
      <div
        style={{
          flex: 1,
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 12,
          padding: "12px 20px 24px",
          alignContent: "center",
          zIndex: 10,
        }}
      >
        {current.options.map((optId) => {
          const meta = ART_REGISTRY[optId];
          const isCorrect = optId === current.target;
          const isWrong = wrongId === optId;
          const isRevealed = solved && isCorrect;

          return (
            <motion.button
              key={`${roundIdx}-${optId}`}
              whileTap={{ scaleX: 1.045, scaleY: 0.91, y: 3 }}
              animate={
                isRevealed
                  ? { scale: [1, 1.1, 1] }
                  : isWrong
                    ? { x: [-7, 7, -5, 5, 0] }
                    : { scale: 1 }
              }
              transition={{ type: "spring", stiffness: 520, damping: 18 }}
              aria-label={meta.label}
              onPointerDown={() => handlePick(optId)}
              style={{
                position: "relative",
                height: 134,
                borderRadius: 24,
                backgroundColor: isRevealed ? "#16A34A" : "#CBD5E1",
                border: isRevealed ? "3px solid #0F1F4B" : "3px solid #0F1F4B",
                padding: 0,
                paddingBottom: 6,
                boxShadow: "0 8px 16px rgba(15,31,75,0.28)",
                display: "flex",
                alignItems: "stretch",
                justifyContent: "stretch",
              }}
            >
              <div
                style={{
                  position: "relative",
                  flex: 1,
                  borderRadius: 20,
                  backgroundColor: isRevealed ? "#DCFCE7" : "#FFFFFF",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 4,
                  padding: 8,
                  overflow: "hidden",
                }}
              >
                <CandyGlint top={5} left={10} width={16} height={4} />
                <ItemArt id={optId} size={80} borderRadius={16} />
                <span
                  style={{
                    fontFamily: "var(--font-display)",
                    fontWeight: 900,
                    fontSize: 13,
                    color: "#0F1F4B",
                  }}
                >
                  {meta.label}
                </span>
              </div>

              {isRevealed && (
                <div
                  style={{
                    position: "absolute",
                    top: -8,
                    right: -8,
                    width: 34,
                    height: 34,
                    borderRadius: 999,
                    backgroundColor: "#22C55E",
                    border: "2.8px solid #0F1F4B",
                    boxShadow: "0 3px 0 #0F1F4B",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <CheckIcon size={18} color="#FFFFFF" />
                </div>
              )}
            </motion.button>
          );
        })}
      </div>

      <GhostHandHint visible={showHint} x={hintX} y={hintY} />
    </div>
  );
};
