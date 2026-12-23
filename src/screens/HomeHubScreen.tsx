import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { GameTopBar } from "../components/GameTopBar";
import { ToyButton, ToyIconButton } from "../components/GameUI";
import { GhostHandHint, useIdleHint } from "../components/GhostHandHint";
import { CrownIcon, GiftIcon } from "../components/Icons";
import { ConfettiBurst } from "../components/JuiceEffects";
import { ZiyLogo } from "../components/ZiyLogo";
import { ScreenId } from "../types";
import { isActivationKey } from "../utils/a11y";
import { playMelodyReward, playSquishPop, playTouchSparkle, speakId, unlockAudio } from "../utils/audio";
import { impactLight, impactMedium } from "../utils/haptics";
import {
  HOME_BOTTOM_ACTIONS,
  HOME_DIORAMA_MASCOTS,
  HomeDioramaMascot,
  HomeMascotId,
} from "../utils/homeDiorama";
import { STICKERS } from "../utils/stickers";

interface HomeHubScreenProps {
  stars: number;
  unlockedStickersCount?: number;
  canOpenGift?: boolean;
  isGrandChampion?: boolean;
  onNavigate: (screen: ScreenId) => void;
}

const FLOATING_LABEL_STYLE: React.CSSProperties = {
  fontFamily: "var(--font-titan)",
  color: "#FFFFFF",
  letterSpacing: "0.03em",
  lineHeight: 1,
  textShadow:
    "2px 0 0 #0F1F4B, -2px 0 0 #0F1F4B, 0 2px 0 #0F1F4B, 0 -2px 0 #0F1F4B, 1.5px 1.5px 0 #0F1F4B, -1.5px 1.5px 0 #0F1F4B, 1.5px -1.5px 0 #0F1F4B, -1.5px -1.5px 0 #0F1F4B, 0 3.5px 0 #0F1F4B",
  userSelect: "none",
};

const SKY_SPARKLES = [
  { left: "14%", top: "10%", size: 12, delay: 0 },
  { left: "86%", top: "14%", size: 10, delay: 0.7 },
  { left: "26%", top: "24%", size: 8, delay: 1.3 },
  { left: "78%", top: "28%", size: 11, delay: 0.4 },
];

export const HomeHubScreen: React.FC<HomeHubScreenProps> = ({
  stars,
  unlockedStickersCount = 0,
  canOpenGift = false,
  isGrandChampion = false,
  onNavigate,
}) => {
  const [sparkKey, setSparkKey] = useState(0);
  const [sparkOriginY, setSparkOriginY] = useState("30%");
  const [activeMascot, setActiveMascot] = useState<HomeMascotId | null>(null);
  const bubbleTimerRef = useRef<number | null>(null);
  const showHint = useIdleHint(4500, true);

  useEffect(() => {
    return () => {
      if (bubbleTimerRef.current !== null) {
        window.clearTimeout(bubbleTimerRef.current);
      }
    };
  }, []);

  const handleActionTap = (target: ScreenId, voice: string) => {
    unlockAudio();
    playSquishPop();
    playTouchSparkle(0.65);
    void impactMedium();
    if (target !== "sticker-book") {
      speakId(voice);
    }
    onNavigate(target);
  };

  const handleCastleTap = () => {
    unlockAudio();
    playMelodyReward();
    void impactLight();
    setSparkOriginY("28%");
    setSparkKey((c) => c + 1);
    speakId("Selamat datang di Kerajaan Momo Land!");
  };

  const handleMascotTap = (mascot: HomeDioramaMascot) => {
    unlockAudio();
    playSquishPop();
    playTouchSparkle(0.7);
    void impactLight();
    setSparkOriginY(`${Math.max(30, 82 - mascot.bottomPct)}%`);
    setSparkKey((c) => c + 1);
    setActiveMascot(mascot.id);
    speakId(mascot.voiceText);
    if (bubbleTimerRef.current !== null) {
      window.clearTimeout(bubbleTimerRef.current);
    }
    bubbleTimerRef.current = window.setTimeout(() => {
      setActiveMascot(null);
      bubbleTimerRef.current = null;
    }, 2600);
  };

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        backgroundImage: 'url("./assets/art/bg-home-diorama.webp")',
        backgroundSize: "cover",
        backgroundPosition: "center",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        overflow: "hidden",
      }}
    >
      <ConfettiBurst triggerKey={sparkKey} count={18} originY={sparkOriginY} />

      <GameTopBar
        stars={stars}
        onOpenSettings={() => onNavigate("parent-gate")}
        leftBadge={
          <motion.button
            type="button"
            whileTap={{ scale: 0.88, rotate: -6 }}
            onPointerDown={handleCastleTap}
            onKeyDown={(e) => {
              if (isActivationKey(e.key)) {
                e.preventDefault();
                handleCastleTap();
              }
            }}
            aria-label="Ziy Labs"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: 2,
              cursor: "pointer",
            }}
          >
            <ZiyLogo size={46} />
          </motion.button>
        }
      />

      {/* Minimal Floating 2-Line Sky Title */}
      <motion.button
        type="button"
        aria-label="Momo Land — sambutan suara"
        whileTap={{ scale: 0.95 }}
        onPointerDown={handleCastleTap}
        onKeyDown={(e) => {
          if (isActivationKey(e.key)) {
            e.preventDefault();
            handleCastleTap();
          }
        }}
        style={{
          position: "relative",
          zIndex: 12,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 4,
          padding: "0 18px",
          marginTop: -6,
          background: "transparent",
          border: "none",
          cursor: "pointer",
        }}
      >
        <motion.h1
          animate={{ y: [0, -4, 0] }}
          transition={{ duration: 3.1, repeat: Infinity, ease: "easeInOut" }}
          className="titan-sticker-lg"
          style={{
            margin: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            fontSize: 44,
            lineHeight: "40px",
            color: "#FFE14D",
            textAlign: "center",
            letterSpacing: "0.02em",
          }}
        >
          <span>MOMO</span>
          <span>LAND</span>
        </motion.h1>

        {isGrandChampion && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 4,
              marginTop: 4,
              padding: "4px 10px",
              borderRadius: 999,
              backgroundColor: "#FEF3C7",
              border: "2.5px solid #0F1F4B",
              boxShadow: "0 3px 0 #0F1F4B",
            }}
          >
            <CrownIcon size={13} color="#D97706" />
            <span
              style={{
                fontFamily: "var(--font-display)",
                fontWeight: 900,
                fontSize: 11,
                color: "#92400E",
              }}
            >
              Juara
            </span>
          </div>
        )}
      </motion.button>

      {/* Open Living Courtyard — Zero Menu Cards, Interactive Castle & 4 Mascots */}
      <div
        style={{
          position: "relative",
          zIndex: 10,
          flex: 1,
          width: "100%",
        }}
      >
        {/* Ambient sky twinkle sparkles */}
        {SKY_SPARKLES.map((spark, idx) => (
          <motion.div
            key={idx}
            aria-hidden="true"
            animate={{ opacity: [0.2, 0.95, 0.2], scale: [0.8, 1.2, 0.8] }}
            transition={{ duration: 2.8, delay: spark.delay, repeat: Infinity, ease: "easeInOut" }}
            style={{
              position: "absolute",
              left: spark.left,
              top: spark.top,
              width: spark.size,
              height: spark.size,
              borderRadius: 999,
              background: "radial-gradient(circle, #FFFFFF 0%, #FEF08A 65%, rgba(254,240,138,0) 100%)",
              pointerEvents: "none",
            }}
          />
        ))}

        {/* Tappable castle hotspot */}
        <button
          type="button"
          aria-label="Kastil Momo Land"
          onPointerDown={handleCastleTap}
          onKeyDown={(e) => {
            if (isActivationKey(e.key)) {
              e.preventDefault();
              handleCastleTap();
            }
          }}
          style={{
            position: "absolute",
            top: "4%",
            left: "18%",
            width: "64%",
            height: "36%",
            background: "transparent",
            border: "none",
            cursor: "pointer",
          }}
        />

        {/* 4 Interactive Living Mascots */}
        {HOME_DIORAMA_MASCOTS.map((mascot) => {
          const isSpeaking = activeMascot === mascot.id;
          return (
            <div
              key={mascot.id}
              style={{
                position: "absolute",
                left: `${mascot.leftPct}%`,
                bottom: `${mascot.bottomPct}%`,
                transform: "translateX(-50%)",
                zIndex: isSpeaking ? 20 : Math.round(100 - mascot.bottomPct),
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
              }}
            >
              <AnimatePresence>
                {isSpeaking && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.72 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.82 }}
                    transition={{ type: "spring", stiffness: 520, damping: 20 }}
                    style={{
                      position: "absolute",
                      bottom: mascot.size + 10,
                      whiteSpace: "nowrap",
                      padding: "6px 12px",
                      borderRadius: 999,
                      backgroundColor: "#FFFFFF",
                      border: "2.5px solid #0F1F4B",
                      boxShadow: "0 3.5px 0 #0F1F4B",
                      fontFamily: "var(--font-display)",
                      fontWeight: 900,
                      fontSize: 12,
                      color: "#0F1F4B",
                      pointerEvents: "none",
                    }}
                  >
                    {mascot.speechText}
                  </motion.div>
                )}
              </AnimatePresence>

              <motion.button
                type="button"
                aria-label={`Sapa ${mascot.name}`}
                whileTap={{ scaleX: 1.08, scaleY: 0.88, y: 3 }}
                animate={
                  isSpeaking
                    ? { y: [0, -14, 0, -6, 0], rotate: [0, -5, 5, 0] }
                    : { y: [0, -5, 0] }
                }
                transition={
                  isSpeaking
                    ? { duration: 0.65, ease: "easeOut" }
                    : {
                        y: {
                          duration: 2.5,
                          delay: mascot.bobDelay,
                          repeat: Infinity,
                          ease: "easeInOut",
                        },
                      }
                }
                onPointerDown={() => handleMascotTap(mascot)}
                onKeyDown={(e) => {
                  if (isActivationKey(e.key)) {
                    e.preventDefault();
                    handleMascotTap(mascot);
                  }
                }}
                style={{
                  position: "relative",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  background: "transparent",
                  border: "none",
                  padding: 0,
                  cursor: "pointer",
                }}
              >
                <img
                  src={mascot.image}
                  alt={mascot.name}
                  draggable={false}
                  style={{
                    width: mascot.size,
                    height: mascot.size,
                    objectFit: "contain",
                    filter: "drop-shadow(0 5px 8px rgba(15,31,75,0.22))",
                    pointerEvents: "none",
                  }}
                />
                <div
                  style={{
                    width: Math.round(mascot.size * 0.62),
                    height: 11,
                    marginTop: -7,
                    borderRadius: 999,
                    backgroundColor: "rgba(15,31,75,0.2)",
                    filter: "blur(2px)",
                    pointerEvents: "none",
                  }}
                />
              </motion.button>
            </div>
          );
        })}
      </div>

      {/* Symmetric Floating 3-Button Glossy Cartoon-Toy Arcade Bar */}
      <div
        style={{
          position: "relative",
          zIndex: 16,
          padding: "4px 18px 18px",
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "center",
          gap: 18,
          background: "transparent",
        }}
      >
        {HOME_BOTTOM_ACTIONS.map((action) => {
          if (action.primary) {
            return (
              <div
                key={action.target}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 5,
                }}
              >
                <ToyButton
                  variant={action.variant}
                  size="lg"
                  sheen
                  pulse
                  aria-label={action.ariaLabel}
                  onPointerDown={() => handleActionTap(action.target, action.voiceText)}
                  style={{
                    width: 150,
                    minHeight: 68,
                    borderRadius: 999,
                  }}
                >
                  <svg
                    aria-hidden="true"
                    width="30"
                    height="30"
                    viewBox="0 0 24 24"
                    fill="#FFFFFF"
                    style={{
                      marginLeft: 3,
                      filter: "drop-shadow(0 2.5px 0 #0F1F4B)",
                    }}
                  >
                    <path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l10.86-6.86a1 1 0 0 0 0-1.7L9.52 4.29A1 1 0 0 0 8 5.14Z" />
                  </svg>
                </ToyButton>
                <span style={{ ...FLOATING_LABEL_STYLE, fontSize: 17 }}>{action.label}</span>
              </div>
            );
          }

          const isSticker = action.target === "sticker-book";
          const ariaLabel = isSticker
            ? `Buku Stiker ${unlockedStickersCount} dari ${STICKERS.length}`
            : action.ariaLabel;

          return (
            <div
              key={action.target}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 5,
              }}
            >
              <div style={{ position: "relative" }}>
                <ToyIconButton
                  variant={action.variant}
                  size={66}
                  aria-label={ariaLabel}
                  onPointerDown={() => handleActionTap(action.target, action.voiceText)}
                >
                  {isSticker ? (
                    <span
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        filter: "drop-shadow(0 2px 0 #0F1F4B)",
                      }}
                    >
                      <GiftIcon size={28} color="#FFFFFF" />
                    </span>
                  ) : (
                    <svg
                      aria-hidden="true"
                      width="28"
                      height="28"
                      viewBox="0 0 24 24"
                      fill="#FFFFFF"
                      style={{ filter: "drop-shadow(0 2px 0 #0F1F4B)" }}
                    >
                      <rect x="3" y="3" width="8" height="8" rx="2.5" />
                      <rect x="13" y="3" width="8" height="8" rx="2.5" />
                      <rect x="3" y="13" width="8" height="8" rx="2.5" />
                      <rect x="13" y="13" width="8" height="8" rx="2.5" />
                    </svg>
                  )}
                </ToyIconButton>

                {isSticker && canOpenGift && (
                  <motion.div
                    animate={{ scale: [1, 1.18, 1] }}
                    transition={{ duration: 1.1, repeat: Infinity, ease: "easeInOut" }}
                    style={{
                      position: "absolute",
                      top: -2,
                      right: -2,
                      width: 22,
                      height: 22,
                      borderRadius: 999,
                      backgroundColor: "#E11D48",
                      border: "2.5px solid #FFFFFF",
                      boxShadow: "0 0 0 2px #0F1F4B",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontFamily: "var(--font-display)",
                      fontWeight: 900,
                      fontSize: 12,
                      color: "#FFFFFF",
                      pointerEvents: "none",
                    }}
                  >
                    !
                  </motion.div>
                )}
              </div>
              <span style={{ ...FLOATING_LABEL_STYLE, fontSize: 15 }}>{action.label}</span>
            </div>
          );
        })}
      </div>

      <GhostHandHint visible={showHint} x="50%" y="87%" />
    </div>
  );
};
