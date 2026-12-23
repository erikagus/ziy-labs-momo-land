import React, { useEffect, useRef, useState } from "react";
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
      [50, 48],
    ],
    4: [
      [24, 18],
      [76, 18],
      [26, 48],
      [74, 48],
    ],
    5: [
      [22, 16],
      [78, 16],
      [50, 34],
      [24, 52],
      [76, 52],
    ],
  };
  return (presets[count] ?? presets[3]).map(([xPercent, yPercent], idx) => ({
    id: idx,
    xPercent,
    yPercent,
    delay: idx * 0.2,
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

  const poppedRef = useRef<Set<string>>(new Set());
  const launchingRef = useRef(false);

  const targetCount = ROUND_STAR_COUNTS[roundIdx];
  const slots = makeStars(targetCount);
  const nextRemaining = slots.find((s) => !popped.includes(s.id));
  const showHint = useIdleHint(4500, !launching && Boolean(nextRemaining));

  useEffect(() => {
    speakId("Ketuk semua bintang berkilau yuk!");
    return () => {
      poppedRef.current.clear();
      launchingRef.current = false;
    };
  }, []);

  const handlePopStar = (id: number) => {
    const key = `${roundIdx}-${id}`;
    if (launchingRef.current || poppedRef.current.has(key)) return;
    poppedRef.current.add(key);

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
      launchingRef.current = true;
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
          poppedRef.current.clear();
          launchingRef.current = false;
          setPopped([]);
          setLaunching(false);
          setRoundIdx((r) => r + 1);
        }
      }, 1500);
    }
  };

  const fuelPct = Math.round((popped.length / targetCount) * 100);
  const rocketLift = launching ? -235 : -Math.round((popped.length / targetCount) * 46);

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        backgroundColor: "#4C1D95",
        backgroundImage: 'url("./assets/art/bg-space-galaxy.webp")',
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
        titleShadow="#1E1B4B"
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
            animate={{ width: `${fuelPct}%` }}
            transition={{ type: "spring", stiffness: 260, damping: 20 }}
            style={{
              height: "100%",
              minWidth: fuelPct > 0 ? 12 : 0,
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

      {/* Interactive Space Star Field + Natural Frame-Free Launching Rocket */}
      <div style={{ position: "relative", flex: 1, width: "100%", zIndex: 10 }}>
        {slots.map((slot) => {
          const isPopped = popped.includes(slot.id);

          return (
            <div
              key={`${roundIdx}-${slot.id}`}
              style={{
                position: "absolute",
                left: `${slot.xPercent}%`,
                top: `${slot.yPercent}%`,
                transform: "translate(-50%, -50%)",
                width: 96,
                height: 96,
                pointerEvents: isPopped ? "none" : "auto",
              }}
            >
              <AnimatePresence>
                {!isPopped && (
                  <motion.button
                    key={`btn-${roundIdx}-${slot.id}`}
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{
                      scale: 1,
                      opacity: 1,
                      transition: { duration: 0.28, delay: slot.delay * 0.35 },
                    }}
                    exit={{
                      scale: 1.45,
                      opacity: 0,
                      rotate: 22,
                      transition: { duration: 0.22, ease: "easeOut" },
                    }}
                    whileTap={{ scale: 0.82 }}
                    aria-label={`Bintang ${slot.id + 1}`}
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      handlePopStar(slot.id);
                    }}
                    style={{
                      width: "100%",
                      height: "100%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      pointerEvents: "auto",
                    }}
                  >
                    <motion.img
                      src="./assets/art/bintang-space-cutout.png"
                      alt="Bintang"
                      animate={{
                        y: [0, -8, 0],
                        rotate: [-4, 4, -4],
                        scale: [1, 1.07, 1],
                      }}
                      transition={{
                        duration: 2.0,
                        delay: slot.delay,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "contain",
                        filter: "drop-shadow(0 0 14px rgba(253, 224, 71, 0.85))",
                        pointerEvents: "none",
                      }}
                    />
                  </motion.button>
                )}
              </AnimatePresence>
            </div>
          );
        })}

        {/* Natural Frame-Free Rising 3D Rocket */}
        <div
          style={{
            position: "absolute",
            left: "50%",
            bottom: 8,
            transform: "translateX(-50%)",
            pointerEvents: "none",
          }}
        >
          <motion.div
            animate={{
              y: rocketLift,
              scale: launching ? [1, 1.12, 0.94] : 1,
            }}
            transition={{ type: "spring", stiffness: 160, damping: 14 }}
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
            }}
          >
            <img
              src="./assets/art/roket-space-cutout.png"
              alt="Roket Momo"
              style={{
                width: 132,
                height: 132,
                objectFit: "contain",
                filter: "drop-shadow(0 10px 22px rgba(250, 204, 21, 0.45))",
              }}
            />
            {(popped.length > 0 || launching) && (
              <motion.div
                animate={{ scaleY: [0.9, 1.4, 0.9], opacity: [0.75, 1, 0.75] }}
                transition={{ duration: 0.32, repeat: Infinity }}
                style={{
                  marginTop: -12,
                  width: 30,
                  height: launching ? 48 : 22,
                  borderRadius: "999px",
                  background: "radial-gradient(circle at top, #FEF08A 0%, #F97316 60%, transparent 100%)",
                  filter: "blur(2px)",
                }}
              />
            )}
          </motion.div>
        </div>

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
