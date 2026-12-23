import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArtItemId, ItemArt } from "../components/GameIllustrations";
import { GamePromptBanner } from "../components/GamePromptBanner";
import { GameTopBar } from "../components/GameTopBar";
import { CandyGlint, ToyProgressBar } from "../components/GameUI";
import { GhostHandHint, useIdleHint } from "../components/GhostHandHint";
import { CheckIcon } from "../components/Icons";
import { ConfettiBurst, FloatingStarPop } from "../components/JuiceEffects";
import { playBoing, playComboFanfare, speakId, speakRandomPraise, speakRandomRetry, unlockAudio } from "../utils/audio";
import { buildOddOneOutRounds } from "../utils/gameLogic";
import { impactLight, notifySuccess } from "../utils/haptics";

interface OddOneOutGameProps {
  stars: number;
  level?: number | null;
  onAddStars: (delta: number) => void;
  onBack: () => void;
  onOpenSettings: () => void;
  onComplete: () => void;
}

export const OddOneOutGame: React.FC<OddOneOutGameProps> = ({
  stars,
  level = null,
  onAddStars,
  onBack,
  onOpenSettings,
  onComplete,
}) => {
  const isChampion = level === 10;
  const rounds = useMemo(() => buildOddOneOutRounds(isChampion ? "champion" : "normal"), [isChampion]);
  const [roundIdx, setRoundIdx] = useState(0);
  const [solved, setSolved] = useState(false);
  const [wrongIdx, setWrongIdx] = useState<number | null>(null);
  const [burstKey, setBurstKey] = useState(0);
  const showHint = useIdleHint(4800, !solved);

  const current = rounds[roundIdx];

  useEffect(() => {
    speakId("Cari satu gambar yang beda yuk!");
  }, [roundIdx]);

  const handlePick = (idx: number) => {
    if (solved) return;
    unlockAudio();

    if (idx === current.oddIndex) {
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
      }, 1300);
    } else {
      playBoing();
      void impactLight();
      setWrongIdx(idx);
      speakRandomRetry();
      window.setTimeout(() => setWrongIdx(null), 420);
    }
  };

  const hintX = current.oddIndex % 2 === 0 ? "27%" : "73%";
  const hintY = current.oddIndex < 2 ? "47%" : "70%";
  const progressPct = Math.round(((roundIdx + (solved ? 1 : 0.3)) / rounds.length) * 100);

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        backgroundColor: isChampion ? "#4C1D95" : "#10B981",
        backgroundImage: isChampion
          ? 'linear-gradient(180deg, rgba(88,28,135,0.44) 0%, rgba(124,58,237,0.28) 55%, rgba(180,83,9,0.36) 100%), url("./assets/art/bg-home-kingdom.webp")'
          : 'linear-gradient(180deg, rgba(16,185,129,0.32) 0%, rgba(5,150,105,0.28) 100%), url("./assets/art/bg-count-orchard.webp")',
        backgroundSize: "cover",
        backgroundPosition: "center",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
    >
      <ConfettiBurst triggerKey={burstKey} count={24} originY="50%" />
      <FloatingStarPop burstKey={burstKey} text="+2" />

      <GameTopBar
        stars={stars}
        title={isChampion ? "KASTIL JUARA" : undefined}
        titleColor={isChampion ? "#FFE14D" : undefined}
        titleShadow={isChampion ? "#3B0764" : undefined}
        onBack={onBack}
        onOpenSettings={onOpenSettings}
      />

      <ToyProgressBar
        current={roundIdx + 1}
        total={rounds.length}
        color="gold"
        progressOverride={progressPct}
      />

      <GamePromptBanner
        text={isChampion ? "Tantangan Juara: Cari Beda!" : "Cari yang Beda!"}
        theme={isChampion ? "lavender" : "cream"}
        onSpeak={() => {
          unlockAudio();
          speakId("Cari satu gambar yang beda yuk!");
        }}
      />

      <div
        style={{
          position: "relative",
          flex: 1,
          padding: "6px 20px 10px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 14,
        }}
      >
        {[0, 2].map((rowStart) => (
          <div key={rowStart} style={{ display: "flex", gap: 14, flex: 1, maxHeight: 184 }}>
            {[rowStart, rowStart + 1].map((idx) => {
              const item = current.options[idx] as ArtItemId;
              const isCorrect = solved && idx === current.oddIndex;
              const isWrong = wrongIdx === idx;

              return (
                <motion.button
                  key={`${roundIdx}-${idx}`}
                  initial={{ scale: 0.72, opacity: 0, y: 14 }}
                  animate={
                    isWrong
                      ? { x: [-9, 9, -6, 6, 0], scale: 0.96, opacity: 1, y: 0 }
                      : isCorrect
                        ? { scale: [1, 1.09, 1.04], rotate: [0, -3, 3, 0], opacity: 1, y: 0 }
                        : { scale: 1, opacity: 1, x: 0, y: 0 }
                  }
                  whileTap={{ scaleX: 1.045, scaleY: 0.91, y: 4 }}
                  transition={{
                    duration: isWrong || isCorrect ? 0.35 : 0.3,
                    delay: isWrong || isCorrect ? 0 : idx * 0.05,
                  }}
                  onPointerDown={() => handlePick(idx)}
                  style={{
                    position: "relative",
                    flex: 1,
                    borderRadius: 24,
                    backgroundColor: isCorrect ? "#D97706" : "#CBD5E1",
                    border: isCorrect ? "3.5px solid #FDE047" : "3px solid #0F1F4B",
                    padding: 0,
                    paddingBottom: 6,
                    boxShadow: isCorrect
                      ? "0 0 0 3px #0F1F4B, 0 10px 20px rgba(15,31,75,0.28)"
                      : "0 8px 16px rgba(15,31,75,0.24)",
                    display: "flex",
                    alignItems: "stretch",
                    justifyContent: "stretch",
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      position: "relative",
                      flex: 1,
                      borderRadius: 20,
                      backgroundColor: isCorrect ? "#FFFBEB" : "#FFFFFF",
                      padding: 10,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      overflow: "hidden",
                    }}
                  >
                    <CandyGlint top={5} left={10} width={16} height={4} />
                    <ItemArt id={item} width="100%" height="100%" borderRadius={16} />
                  </div>

                  <AnimatePresence>
                    {isCorrect && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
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
                        <CheckIcon size={18} color="#FFFFFF" />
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

      {/* Bottom Koko Cheer Strip */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 10,
          padding: "4px 20px 16px",
        }}
      >
        <motion.img
          src="./assets/art/koko-island-main.png"
          alt="Koko"
          animate={solved ? { y: [0, -14, 0], scale: [1, 1.14, 1] } : { y: [0, -4, 0] }}
          transition={{ duration: solved ? 0.45 : 2, repeat: solved ? 1 : Infinity }}
          style={{ width: 68, height: 68, objectFit: "contain" }}
        />
        <div
          style={{
            padding: "9px 16px",
            borderRadius: 999,
            backgroundColor: "rgba(255,255,255,0.95)",
            border: "3px solid #D1FAE5",
            boxShadow: "0 4px 0 #065F46",
            fontFamily: "var(--font-display)",
            fontWeight: 900,
            fontSize: 13,
            color: "#065F46",
          }}
        >
          {solved ? "Yeay! Kamu jeli banget!" : "Ketuk 1 gambar yang beda!"}
        </div>
      </div>
    </div>
  );
};
