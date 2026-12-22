import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { GamePromptBanner } from "../components/GamePromptBanner";
import { GameTopBar } from "../components/GameTopBar";
import { ToyButton, ToyProgressBar } from "../components/GameUI";
import { ConfettiBurst, FloatingStarPop } from "../components/JuiceEffects";
import {
  playBubblePop,
  playSplash,
  playStarChime,
  playTouchSparkle,
  speakId,
  unlockAudio,
} from "../utils/audio";
import {
  BUBBLE_WASH_ROUNDS,
  BubbleWashState,
  MUD_SPOT_COUNT,
  createBubbleWashRound,
  rinseBubbles,
  scrubMudSpot,
} from "../utils/gameLogic";
import { impactLight, impactMedium } from "../utils/haptics";

interface BubbleWashGameProps {
  stars: number;
  onAddStars: (delta: number) => void;
  onBack: () => void;
  onOpenSettings: () => void;
  onComplete: () => void;
}

const MUD_SPOTS: ReadonlyArray<{ x: number; y: number; r: number }> = [
  { x: 34, y: 26, r: 22 },
  { x: 64, y: 24, r: 20 },
  { x: 28, y: 50, r: 21 },
  { x: 52, y: 46, r: 24 },
  { x: 72, y: 54, r: 20 },
  { x: 46, y: 68, r: 22 },
];

const WATER_DROPS = [
  { x: 26, delay: 0 },
  { x: 38, delay: 0.12 },
  { x: 50, delay: 0.06 },
  { x: 62, delay: 0.18 },
  { x: 74, delay: 0.09 },
  { x: 44, delay: 0.24 },
];

export const BubbleWashGame: React.FC<BubbleWashGameProps> = ({
  stars,
  onAddStars,
  onBack,
  onOpenSettings,
  onComplete,
}) => {
  const [washState, setWashState] = useState<BubbleWashState>(() =>
    createBubbleWashRound(0)
  );
  const [spongePos, setSpongePos] = useState<{ x: number; y: number } | null>(null);
  const [isRinsingHold, setIsRinsingHold] = useState(false);
  const [isWaterBurst, setIsWaterBurst] = useState(false);
  const [confettiKey, setConfettiKey] = useState(0);
  const [starPopKey, setStarPopKey] = useState(0);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const isPointerDownRef = useRef(false);
  const advanceTimerRef = useRef<number | null>(null);
  const rinseIntervalRef = useRef<number | null>(null);
  const waterBurstTimerRef = useRef<number | null>(null);
  const rewardedRoundRef = useRef<number>(-1);

  const currentRound = BUBBLE_WASH_ROUNDS[washState.roundIndex];

  useEffect(() => {
    return () => {
      if (advanceTimerRef.current !== null) window.clearTimeout(advanceTimerRef.current);
      if (rinseIntervalRef.current !== null) window.clearInterval(rinseIntervalRef.current);
      if (waterBurstTimerRef.current !== null) window.clearTimeout(waterBurstTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (washState.phase !== "sparkle") return;
    if (rewardedRoundRef.current === washState.roundIndex) return;
    rewardedRoundRef.current = washState.roundIndex;

    setIsRinsingHold(false);
    if (rinseIntervalRef.current !== null) {
      window.clearInterval(rinseIntervalRef.current);
      rinseIntervalRef.current = null;
    }

    onAddStars(1);
    setConfettiKey((k) => k + 1);
    setStarPopKey((k) => k + 1);
    playStarChime();
    void impactMedium();
    speakId("Hore! Kamu hebat sekali!");

    const isLastRound = washState.roundIndex >= BUBBLE_WASH_ROUNDS.length - 1;
    advanceTimerRef.current = window.setTimeout(() => {
      if (isLastRound) {
        onComplete();
      } else {
        setSpongePos(null);
        setWashState(createBubbleWashRound(washState.roundIndex + 1));
      }
      advanceTimerRef.current = null;
    }, 1450);
  }, [washState.phase, washState.roundIndex, onAddStars, onComplete]);

  const applyScrubAtSpot = (spotIdx: number) => {
    setWashState((prev) => {
      const next = scrubMudSpot(prev, spotIdx);
      if (next !== prev) {
        playBubblePop();
        void impactLight();
        if (next.phase === "rinse") {
          playTouchSparkle(0.8);
        }
      }
      return next;
    });
  };

  const applyRinseStep = (amount: number) => {
    setWashState((prev) => {
      if (prev.phase !== "rinse") return prev;
      const next = rinseBubbles(prev, amount);
      if (next !== prev) {
        playSplash();
        void impactLight();
      }
      return next;
    });
    setIsWaterBurst(true);
    if (waterBurstTimerRef.current !== null) window.clearTimeout(waterBurstTimerRef.current);
    waterBurstTimerRef.current = window.setTimeout(() => {
      setIsWaterBurst(false);
      waterBurstTimerRef.current = null;
    }, 320);
  };

  const handleStagePointer = (clientX: number, clientY: number, isDown: boolean) => {
    if (!stageRef.current) return;
    unlockAudio();

    if (washState.phase === "rinse") {
      if (isDown) applyRinseStep(34);
      return;
    }

    if (washState.phase !== "scrub") return;

    const rect = stageRef.current.getBoundingClientRect();
    const xPct = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
    const yPct = Math.max(0, Math.min(100, ((clientY - rect.top) / rect.height) * 100));
    setSpongePos({ x: xPct, y: yPct });

    MUD_SPOTS.forEach((spot, idx) => {
      const dist = Math.hypot(xPct - spot.x, yPct - spot.y);
      if (dist <= 18) {
        applyScrubAtSpot(idx);
      }
    });
  };

  const startHoldRinse = () => {
    unlockAudio();
    setIsRinsingHold(true);
    applyRinseStep(34);
    if (rinseIntervalRef.current !== null) window.clearInterval(rinseIntervalRef.current);
    rinseIntervalRef.current = window.setInterval(() => {
      applyRinseStep(15);
    }, 150);
  };

  const stopHoldRinse = () => {
    setIsRinsingHold(false);
    if (rinseIntervalRef.current !== null) {
      window.clearInterval(rinseIntervalRef.current);
      rinseIntervalRef.current = null;
    }
  };

  const promptText =
    washState.phase === "scrub"
      ? `Gosok busa di badan ${currentRound.name}!`
      : washState.phase === "rinse"
        ? "Siram air sampai bersih!"
        : `Wah, ${currentRound.name} bersih kinclong!`;

  const bubbleOpacity =
    washState.phase === "sparkle"
      ? 0
      : Math.max(0.18, 1 - washState.rinseProgress / 100);

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        backgroundImage: 'url("./assets/art/bg-bubble-wash.png")',
        backgroundSize: "cover",
        backgroundPosition: "center",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        overflow: "hidden",
        userSelect: "none",
        touchAction: "none",
      }}
    >
      <ConfettiBurst triggerKey={confettiKey} count={24} originY="54%" />
      <FloatingStarPop burstKey={starPopKey} text="+1 ⭐" />

      <div>
        <GameTopBar
          title="MANDI BUSA"
          titleColor="#FFE14D"
          stars={stars}
          onBack={onBack}
          onOpenSettings={onOpenSettings}
        />

        <ToyProgressBar
          current={washState.roundIndex + (washState.phase === "sparkle" ? 1 : 0)}
          total={BUBBLE_WASH_ROUNDS.length}
          color="cyan"
        />

        <GamePromptBanner
          text={promptText}
          theme="sky"
          badgeText={`${washState.roundIndex + 1}/${BUBBLE_WASH_ROUNDS.length}`}
        />
      </div>

      {/* Interactive Bathtub Mascot Stage */}
      <div
        style={{
          position: "relative",
          flex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "flex-end",
          paddingBottom: 92,
        }}
      >
        <div
          ref={stageRef}
          onPointerDown={(e) => {
            isPointerDownRef.current = true;
            e.currentTarget.setPointerCapture?.(e.pointerId);
            handleStagePointer(e.clientX, e.clientY, true);
          }}
          onPointerMove={(e) => {
            if (!isPointerDownRef.current) return;
            handleStagePointer(e.clientX, e.clientY, false);
          }}
          onPointerUp={() => {
            isPointerDownRef.current = false;
            setSpongePos(null);
          }}
          onPointerCancel={() => {
            isPointerDownRef.current = false;
            setSpongePos(null);
          }}
          style={{
            position: "relative",
            width: 230,
            height: 230,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: washState.phase === "scrub" ? "grab" : "pointer",
          }}
        >
          {/* Floating 3D Showerhead during rinse phase */}
          <AnimatePresence>
            {washState.phase === "rinse" && (
              <motion.img
                src="./assets/art/toy-shower.png"
                alt="Shower"
                initial={{ opacity: 0, x: 40, y: -30, rotate: 18 }}
                animate={{
                  opacity: 1,
                  x: 0,
                  y: isRinsingHold || isWaterBurst ? [0, -5, 0] : [0, -4, 0],
                  rotate: isRinsingHold || isWaterBurst ? -10 : 0,
                }}
                exit={{ opacity: 0, x: 50, y: -20 }}
                transition={{ duration: 0.45 }}
                draggable={false}
                style={{
                  position: "absolute",
                  top: -54,
                  right: -28,
                  width: 96,
                  height: 96,
                  objectFit: "contain",
                  zIndex: 18,
                  filter: "drop-shadow(0 6px 10px rgba(15,31,75,0.22))",
                  pointerEvents: "none",
                }}
              />
            )}
          </AnimatePresence>

          {/* Animated water droplets while rinsing */}
          <AnimatePresence>
            {washState.phase === "rinse" && (isRinsingHold || isWaterBurst) && (
              <div
                style={{
                  position: "absolute",
                  inset: -12,
                  zIndex: 17,
                  pointerEvents: "none",
                  overflow: "hidden",
                }}
              >
                {WATER_DROPS.map((drop, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: [0.95, 0.9, 0], y: 210 }}
                    transition={{
                      duration: 0.55,
                      delay: drop.delay,
                      repeat: Infinity,
                      ease: "easeIn",
                    }}
                    style={{
                      position: "absolute",
                      left: `${drop.x}%`,
                      top: 0,
                      width: 11,
                      height: 18,
                      borderRadius: "50% 50% 55% 55% / 65% 65% 35% 35%",
                      background:
                        "linear-gradient(180deg, #E0F2FE 0%, #38BDF8 60%, #0284C7 100%)",
                      border: "1.5px solid #FFFFFF",
                      boxShadow: "0 2px 4px rgba(2,132,199,0.35)",
                    }}
                  />
                ))}
              </div>
            )}
          </AnimatePresence>

          {/* Current 3D Mascot inside the bathtub */}
          <motion.img
            key={currentRound.id}
            src={currentRound.image}
            alt={currentRound.name}
            draggable={false}
            initial={{ scale: 0.72, y: 28, opacity: 0 }}
            animate={
              washState.phase === "sparkle"
                ? { scale: [1, 1.12, 1.04], y: [0, -24, 0, -10, 0], rotate: [0, -6, 6, 0], opacity: 1 }
                : { scale: 1, y: [0, -3, 0], opacity: 1 }
            }
            transition={
              washState.phase === "sparkle"
                ? { duration: 0.9, ease: "easeOut" }
                : { y: { duration: 2.2, repeat: Infinity, ease: "easeInOut" }, duration: 0.35 }
            }
            style={{
              width: 216,
              height: 216,
              objectFit: "contain",
              position: "relative",
              zIndex: 5,
              filter:
                washState.phase === "sparkle"
                  ? "drop-shadow(0 0 18px rgba(254,240,138,0.95)) drop-shadow(0 8px 12px rgba(15,31,75,0.18))"
                  : "drop-shadow(0 8px 12px rgba(15,31,75,0.18))",
              pointerEvents: "none",
            }}
          />

          {/* 6 Mud Blobs -> Fluffy Soap Bubble Clusters */}
          {MUD_SPOTS.map((spot, idx) => {
            const isCleaned = washState.cleanedSpots.includes(idx);

            if (!isCleaned) {
              return (
                <motion.button
                  key={`mud-${idx}`}
                  type="button"
                  aria-label={`Gosok noda ${idx + 1}`}
                  initial={{ scale: 0.4, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  whileTap={{ scale: 0.75 }}
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    unlockAudio();
                    applyScrubAtSpot(idx);
                  }}
                  style={{
                    position: "absolute",
                    left: `${spot.x}%`,
                    top: `${spot.y}%`,
                    transform: "translate(-50%, -50%)",
                    width: spot.r * 2.1,
                    height: spot.r * 1.75,
                    borderRadius: "58% 42% 48% 52% / 46% 58% 42% 54%",
                    background:
                      "radial-gradient(circle at 32% 28%, #A16207 0%, #713F12 62%, #451A03 100%)",
                    border: "2.5px solid #291003",
                    boxShadow: "inset 0 3px 0 rgba(254,243,199,0.22), 0 3px 6px rgba(15,31,75,0.26)",
                    zIndex: 10,
                    cursor: "pointer",
                  }}
                >
                  <span
                    style={{
                      position: "absolute",
                      top: 5,
                      left: 8,
                      width: 10,
                      height: 5,
                      borderRadius: 999,
                      backgroundColor: "rgba(255,255,255,0.3)",
                      transform: "rotate(-16deg)",
                    }}
                  />
                </motion.button>
              );
            }

            if (washState.phase === "sparkle") return null;

            return (
              <motion.div
                key={`foam-${idx}`}
                initial={{ scale: 0.25, opacity: 0 }}
                animate={{
                  scale: isRinsingHold || isWaterBurst ? [1, 0.9, 1] : [1, 1.07, 1],
                  opacity: bubbleOpacity,
                }}
                transition={{ duration: 0.9, repeat: Infinity, ease: "easeInOut" }}
                style={{
                  position: "absolute",
                  left: `${spot.x}%`,
                  top: `${spot.y}%`,
                  transform: "translate(-50%, -50%)",
                  width: spot.r * 2.55,
                  height: spot.r * 2.25,
                  zIndex: 11,
                  pointerEvents: "none",
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    left: "8%",
                    top: "12%",
                    width: 28,
                    height: 28,
                    borderRadius: 999,
                    background:
                      "radial-gradient(circle at 30% 28%, #FFFFFF 0%, #E0F2FE 68%, #BAE6FD 100%)",
                    border: "1.8px solid rgba(255,255,255,0.95)",
                    boxShadow: "0 3px 6px rgba(14,165,233,0.22)",
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    right: "6%",
                    top: "20%",
                    width: 23,
                    height: 23,
                    borderRadius: 999,
                    background:
                      "radial-gradient(circle at 30% 28%, #FFFFFF 0%, #FCE7F3 72%, #E0F2FE 100%)",
                    border: "1.5px solid rgba(255,255,255,0.95)",
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    left: "28%",
                    bottom: "4%",
                    width: 20,
                    height: 20,
                    borderRadius: 999,
                    background:
                      "radial-gradient(circle at 30% 28%, #FFFFFF 0%, #DBEAFE 75%, #BAE6FD 100%)",
                    border: "1.5px solid rgba(255,255,255,0.95)",
                  }}
                />
              </motion.div>
            );
          })}

          {/* Clean Sparkle Stars in sparkle finale */}
          <AnimatePresence>
            {washState.phase === "sparkle" &&
              [
                { left: "12%", top: "14%", size: 22, delay: 0 },
                { left: "82%", top: "18%", size: 26, delay: 0.12 },
                { left: "18%", top: "70%", size: 18, delay: 0.2 },
                { left: "80%", top: "64%", size: 20, delay: 0.08 },
              ].map((s, idx) => (
                <motion.div
                  key={idx}
                  initial={{ scale: 0, rotate: -30, opacity: 0 }}
                  animate={{ scale: [0, 1.35, 1], rotate: 0, opacity: 1 }}
                  exit={{ scale: 0, opacity: 0 }}
                  transition={{ duration: 0.45, delay: s.delay }}
                  style={{
                    position: "absolute",
                    left: s.left,
                    top: s.top,
                    width: s.size,
                    height: s.size,
                    borderRadius: 6,
                    background: "radial-gradient(circle, #FFFFFF 0%, #FDE047 65%, #F59E0B 100%)",
                    boxShadow: "0 0 12px rgba(254,240,138,0.95)",
                    transform: "rotate(45deg)",
                    zIndex: 19,
                    pointerEvents: "none",
                  }}
                />
              ))}
          </AnimatePresence>

          {/* Active finger-following 3D sponge sprite */}
          {washState.phase === "scrub" && spongePos && (
            <img
              src="./assets/art/toy-sponge.png"
              alt="Spons"
              draggable={false}
              style={{
                position: "absolute",
                left: `${spongePos.x}%`,
                top: `${spongePos.y}%`,
                width: 78,
                height: 78,
                objectFit: "contain",
                transform: "translate(-50%, -50%) rotate(-10deg)",
                filter: "drop-shadow(0 6px 10px rgba(15,31,75,0.28))",
                zIndex: 25,
                pointerEvents: "none",
              }}
            />
          )}
        </div>
      </div>

      {/* Bottom Tool Dock */}
      <div
        style={{
          position: "relative",
          zIndex: 20,
          padding: "8px 18px 20px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 8,
        }}
      >
        {washState.phase === "scrub" && (
          <div
            style={{
              width: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 12,
              padding: "10px 16px",
              borderRadius: 24,
              background: "linear-gradient(180deg, #FFFFFF 0%, #E0F2FE 100%)",
              border: "3px solid #0F1F4B",
              boxShadow: "0 5px 0 #0F1F4B, 0 10px 18px rgba(15,31,75,0.18)",
            }}
          >
            <motion.img
              src="./assets/art/toy-sponge.png"
              alt="Spons Sabun"
              draggable={false}
              animate={{ rotate: [-8, 8, -8], x: [-3, 3, -3] }}
              transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
              style={{ width: 52, height: 52, objectFit: "contain", flexShrink: 0 }}
            />
            <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <span
                style={{
                  fontFamily: "var(--font-titan)",
                  fontSize: 15,
                  color: "#0369A1",
                  lineHeight: 1.15,
                }}
              >
                Usap lumpur sampai penuh busa!
              </span>
              <span
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: 13,
                  fontWeight: 900,
                  color: "#0F1F4B",
                }}
              >
                {washState.cleanedSpots.length}/{MUD_SPOT_COUNT} bercak dibersihkan
              </span>
            </div>
          </div>
        )}

        {washState.phase === "rinse" && (
          <ToyButton
            variant="cyan"
            size="lg"
            fullWidth
            sheen
            pulse={!isRinsingHold}
            aria-label="Siram Air"
            onPointerDown={startHoldRinse}
            onClick={() => {
              // Handled via pointerDown/hold for snappy toddler response
            }}
            style={{
              minHeight: 68,
            }}
          >
            <div
              onPointerUp={stopHoldRinse}
              onPointerLeave={stopHoldRinse}
              onPointerCancel={stopHoldRinse}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 10,
                width: "100%",
              }}
            >
              <img
                src="./assets/art/toy-shower.png"
                alt="Shower"
                draggable={false}
                style={{
                  width: 40,
                  height: 40,
                  objectFit: "contain",
                  filter: "drop-shadow(0 2px 0 #0F1F4B)",
                }}
              />
              <span style={{ fontSize: 21 }}>
                SIRAM AIR! ({washState.rinseProgress}%)
              </span>
            </div>
          </ToyButton>
        )}

        {washState.phase === "sparkle" && (
          <div
            style={{
              padding: "12px 24px",
              borderRadius: 999,
              background: "linear-gradient(180deg, #FEF08A 0%, #FACC15 100%)",
              border: "3px solid #0F1F4B",
              boxShadow: "0 4px 0 #0F1F4B",
              fontFamily: "var(--font-titan)",
              fontSize: 19,
              color: "#78350F",
            }}
          >
            Bersih &amp; Wangi! ⭐
          </div>
        )}
      </div>

      {/* Global pointer-up release safety for hold-to-rinse */}
      {isRinsingHold && (
        <div
          onPointerUp={stopHoldRinse}
          onPointerCancel={stopHoldRinse}
          style={{ position: "fixed", inset: 0, zIndex: 19, background: "transparent" }}
        />
      )}
    </div>
  );
};
