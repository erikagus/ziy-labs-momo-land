import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { GamePromptBanner } from "../components/GamePromptBanner";
import { GameTopBar } from "../components/GameTopBar";
import { GhostHandHint, useIdleHint } from "../components/GhostHandHint";
import { StarIcon } from "../components/Icons";
import { ConfettiBurst, FloatingStarPop } from "../components/JuiceEffects";
import {
  playBubblePop,
  playComboFanfare,
  playStarFly,
  playWhoosh,
  speakId,
  speakRandomPraise,
  unlockAudio,
} from "../utils/audio";
import { impactMedium, notifySuccess } from "../utils/haptics";

interface SpacePopGameProps {
  stars: number;
  onAddStars: (delta: number) => void;
  onBack: () => void;
  onOpenSettings: () => void;
  onComplete: () => void;
}

interface StarSlot {
  id: number;
  xPercent: number;
  yPercent: number;
  delay: number;
}

const ROUND_STAR_COUNTS = [3, 4, 5];

function makeStars(count: number): StarSlot[] {
  const presets: Record<number, [number, number][]> = {
    3: [
      [25, 22],
      [75, 24],
      [50, 50],
    ],
    4: [
      [24, 20],
      [76, 20],
      [28, 52],
      [72, 52],
    ],
    5: [
      [22, 18],
      [78, 18],
      [50, 36],
      [24, 56],
      [76, 56],
    ],
  };
  return (presets[count] ?? presets[3]).map(([xPercent, yPercent], idx) => ({
    id: idx,
    xPercent,
    yPercent,
    delay: idx * 0.25,
  }));
}

export const SpacePopGame: React.FC<SpacePopGameProps> = ({
  stars,
  onAddStars,
  onBack,
  onOpenSettings,
  onComplete,
}) => {
  const [roundIdx, setRoundIdx] = useState(0);
  const [popped, setPopped] = useState<number[]>([]);
  const [launching, setLaunching] = useState(false);
  const [burstKey, setBurstKey] = useState(0);

  const targetCount = ROUND_STAR_COUNTS[roundIdx];
  const slots = makeStars(targetCount);
  const nextRemaining = slots.find((s) => !popped.includes(s.id));
  const showHint = useIdleHint(4500, !launching && Boolean(nextRemaining));

  useEffect(() => {
    setPopped([]);
    setLaunching(false);
    if (roundIdx === 0) {
      speakId("Ketuk semua bintang berkilau yuk!");
    }
  }, [roundIdx]);

  const handlePopStar = (id: number) => {
    if (launching || popped.includes(id)) return;
    unlockAudio();
    void impactMedium();

    const next = [...popped, id];
    setPopped(next);
    setBurstKey((k) => k + 1);
    playStarFly();
    playBubblePop(next.length);
    onAddStars(1);

    if (next.length === Math.ceil(targetCount / 2) && next.length < targetCount) {
      speakId("Asyik, makin tinggi!");
    }

    if (next.length >= targetCount) {
      setLaunching(true);
      playWhoosh();
      playComboFanfare(roundIdx + 1);
      void notifySuccess();

      const isFinalRound = roundIdx + 1 >= ROUND_STAR_COUNTS.length;
      if (isFinalRound) {
        speakId("Wuuush! Roketnya meluncur ke bulan!");
      } else {
        speakRandomPraise();
      }

      window.setTimeout(() => {
        if (isFinalRound) {
          onComplete();
        } else {
          setRoundIdx((r) => r + 1);
        }
      }, 1500);
    }
  };

  const fuelPct = Math.round((popped.length / targetCount) * 100);
  const rocketLift = launching ? -230 : -Math.round((popped.length / targetCount) * 44);

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        backgroundColor: "#4C1D95",
        backgroundImage: 'url("./assets/art/bg-space-galaxy.png")',
        backgroundSize: "cover",
        backgroundPosition: "center",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
    >
      <ConfettiBurst triggerKey={burstKey} count={20} originY="44%" />
      <FloatingStarPop burstKey={burstKey} text="+1" />

      <GameTopBar
        stars={stars}
        title="ROKET ANGKASA"
        titleColor="#FFE14D"
        titleShadow="#4C1D95"
        onBack={onBack}
        onOpenSettings={onOpenSettings}
      />

      {/* Cosmic Fuel Bar */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "2px 20px 8px", zIndex: 15 }}>
        <div
          style={{
            flex: 1,
            height: 22,
            padding: 3,
            borderRadius: 999,
            backgroundColor: "#2E1065",
            border: "3px solid #FFFFFF",
            overflow: "hidden",
          }}
        >
          <motion.div
            animate={{ width: `${Math.max(10, fuelPct)}%` }}
            transition={{ type: "spring", stiffness: 260, damping: 20 }}
            style={{
              height: "100%",
              borderRadius: 999,
              background: "linear-gradient(90deg, #FACC15 0%, #FB7185 100%)",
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
              color: "#5B21B6",
            }}
          >
            {popped.length}/{targetCount}
          </span>
        </div>
      </div>

      <GamePromptBanner
        text="Ketuk Semua Bintang!"
        theme="lavender"
        badgeText={`Ronde ${roundIdx + 1}/3`}
        onSpeak={() => {
          unlockAudio();
          speakId("Ketuk semua bintang berkilau yuk!");
        }}
      />

      {/* Interactive Space Star Field + Launching Rocket */}
      <div style={{ position: "relative", flex: 1, width: "100%", zIndex: 10 }}>
        <AnimatePresence>
          {slots.map((slot) => {
            const isPopped = popped.includes(slot.id);
            if (isPopped) return null;

            return (
              <motion.button
                key={`${roundIdx}-${slot.id}`}
                initial={{ scale: 0, rotate: -30 }}
                animate={{
                  scale: [1, 1.1, 1],
                  y: [0, -10, 0],
                  rotate: [-5, 5, -5],
                }}
                exit={{ scale: 1.7, opacity: 0, rotate: 28 }}
                whileTap={{ scale: 0.8 }}
                transition={{
                  scale: { duration: 1.5, delay: slot.delay, repeat: Infinity },
                  y: { duration: 2.2, delay: slot.delay, repeat: Infinity, ease: "easeInOut" },
                  rotate: { duration: 2.8, delay: slot.delay, repeat: Infinity, ease: "easeInOut" },
                }}
                aria-label={`Bintang ${slot.id + 1}`}
                onPointerDown={() => handlePopStar(slot.id)}
                style={{
                  position: "absolute",
                  left: `${slot.xPercent}%`,
                  top: `${slot.yPercent}%`,
                  transform: "translate(-50%, -50%)",
                  width: 92,
                  height: 92,
                  borderRadius: 999,
                  backgroundColor: "#FEF08A",
                  border: "4px solid #FFFFFF",
                  boxShadow: "0 0 24px rgba(253, 224, 71, 0.75), 0 6px 0 #CA8A04",
                  padding: 6,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <img
                  src="./assets/art/quiz-bintang.png"
                  alt="Bintang"
                  style={{ width: "100%", height: "100%", borderRadius: 999, objectFit: "cover" }}
                />
              </motion.button>
            );
          })}
        </AnimatePresence>

        {/* Rising Glossy 3D Rocket */}
        <motion.div
          animate={{
            y: rocketLift,
            scale: launching ? [1, 1.12, 0.92] : 1,
          }}
          transition={{ type: "spring", stiffness: 160, damping: 14 }}
          style={{
            position: "absolute",
            left: "50%",
            bottom: 14,
            transform: "translateX(-50%)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              width: 118,
              height: 118,
              borderRadius: 28,
              backgroundColor: "rgba(255, 255, 255, 0.92)",
              border: "4px solid #FDE047",
              boxShadow: "0 0 28px rgba(250, 204, 21, 0.55), 0 8px 0 #4C1D95",
              padding: 6,
              overflow: "hidden",
            }}
          >
            <img
              src="./assets/art/quiz-roket.png"
              alt="Roket Momo"
              style={{ width: "100%", height: "100%", borderRadius: 20, objectFit: "cover" }}
            />
          </div>
          {(popped.length > 0 || launching) && (
            <motion.div
              animate={{ scaleY: [0.9, 1.35, 0.9], opacity: [0.85, 1, 0.85] }}
              transition={{ duration: 0.35, repeat: Infinity }}
              style={{
                marginTop: -4,
                width: 34,
                height: launching ? 48 : 26,
                borderRadius: "0 0 999px 999px",
                background: "linear-gradient(180deg, #FDE047 0%, #F97316 55%, #EF4444 100%)",
                boxShadow: "0 6px 18px rgba(249, 115, 22, 0.8)",
              }}
            />
          )}
        </motion.div>

        {nextRemaining && (
          <GhostHandHint
            visible={showHint}
            x={`${nextRemaining.xPercent}%`}
            y={`${nextRemaining.yPercent}%`}
          />
        )}
      </div>

      {/* Bottom Momo Cheer Strip */}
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
          src="./assets/art/momo-quiz-curious.png"
          alt="Momo"
          animate={launching ? { y: [0, -14, 0], scale: [1, 1.15, 1] } : { y: [0, -4, 0] }}
          transition={{ duration: launching ? 0.45 : 2, repeat: launching ? 1 : Infinity }}
          style={{ width: 66, height: 66, objectFit: "contain" }}
        />
        <div
          style={{
            padding: "9px 16px",
            borderRadius: 999,
            backgroundColor: "rgba(255,255,255,0.95)",
            border: "3px solid #DDD6FE",
            boxShadow: "0 4px 0 #4C1D95",
            fontFamily: "var(--font-display)",
            fontWeight: 900,
            fontSize: 13,
            color: "#5B21B6",
          }}
        >
          {launching ? "Wuuush! Meluncur ke bulan!" : "Ketuk bintang buat isi roket!"}
        </div>
      </div>
    </div>
  );
};
