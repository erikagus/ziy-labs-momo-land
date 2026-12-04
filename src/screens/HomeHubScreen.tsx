import React, { useState } from "react";
import { motion } from "framer-motion";
import { GameTopBar } from "../components/GameTopBar";
import { GhostHandHint, useIdleHint } from "../components/GhostHandHint";
import { StarIcon } from "../components/Icons";
import { ConfettiBurst, GlossBar } from "../components/JuiceEffects";
import { ScreenId } from "../types";
import { playMelodyReward, playSquishPop, playTouchSparkle, speakId, unlockAudio } from "../utils/audio";
import { impactLight, impactMedium } from "../utils/haptics";

interface HomeHubScreenProps {
  stars: number;
  onNavigate: (screen: ScreenId) => void;
}

interface IslandConfig {
  id: ScreenId;
  title: string;
  image: string;
  gradient: string;
  lip: string;
  shadowRgba: string;
  voice: string;
  delay: number;
}

const ISLANDS: IslandConfig[] = [
  {
    id: "lesson-map",
    title: "BELAJAR",
    image: "./assets/art/momo-island-belajar.png",
    gradient: "linear-gradient(180deg, #A3E635 0%, #22C55E 100%)",
    lip: "#15803D",
    shadowRgba: "rgba(21, 128, 61, 0.28)",
    voice: "Ayo belajar seru bareng Momo!",
    delay: 0,
  },
  {
    id: "games-grid",
    title: "MAIN",
    image: "./assets/art/koko-island-main.png",
    gradient: "linear-gradient(180deg, #C084FC 0%, #7E22CE 100%)",
    lip: "#581C87",
    shadowRgba: "rgba(88, 28, 135, 0.28)",
    voice: "Kita main game seru yuk!",
    delay: 0.2,
  },
  {
    id: "tap-object",
    title: "TEBAK",
    image: "./assets/art/piko-island-tebak.png",
    gradient: "linear-gradient(180deg, #38BDF8 0%, #0284C7 100%)",
    lip: "#0369A1",
    shadowRgba: "rgba(3, 105, 161, 0.28)",
    voice: "Ayo main tebak gambar!",
    delay: 0.4,
  },
  {
    id: "coloring",
    title: "MEWARNAI",
    image: "./assets/art/lulu-island-mewarnai.png",
    gradient: "linear-gradient(180deg, #FB7185 0%, #E11D48 100%)",
    lip: "#9F1239",
    shadowRgba: "rgba(159, 18, 57, 0.28)",
    voice: "Ayo mewarnai bareng Lulu!",
    delay: 0.6,
  },
];

export const HomeHubScreen: React.FC<HomeHubScreenProps> = ({ stars, onNavigate }) => {
  const [castleSpark, setCastleSpark] = useState(0);
  const showHint = useIdleHint(4500, true);

  const handleIslandTap = (target: ScreenId, voice: string) => {
    unlockAudio();
    playSquishPop();
    playTouchSparkle(0.65);
    void impactMedium();
    speakId(voice);
    onNavigate(target);
  };

  const handleCastleTap = () => {
    unlockAudio();
    playMelodyReward();
    void impactLight();
    setCastleSpark((c) => c + 1);
    speakId("Selamat datang di Kerajaan Momo Land!");
  };

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        backgroundImage: 'url("./assets/art/bg-home-kingdom.png")',
        backgroundSize: "cover",
        backgroundPosition: "center",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        overflow: "hidden",
      }}
    >
      <ConfettiBurst triggerKey={castleSpark} count={18} originY="24%" />

      <GameTopBar
        stars={stars}
        onOpenSettings={() => onNavigate("parent-gate")}
        leftBadge={
          <motion.div
            whileTap={{ scale: 0.92 }}
            onPointerDown={handleCastleTap}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              padding: "7px 13px",
              borderRadius: 999,
              backgroundColor: "rgba(255, 255, 255, 0.9)",
              border: "2.5px solid #FFFFFF",
              boxShadow: "0 4px 0 rgba(45, 27, 78, 0.14)",
              cursor: "pointer",
            }}
          >
            <StarIcon size={14} color="#EC4899" />
            <span
              style={{
                fontFamily: "var(--font-display)",
                fontWeight: 900,
                fontSize: 12,
                letterSpacing: "0.06em",
                color: "#2D1B4E",
              }}
            >
              ZIY LABS
            </span>
          </motion.div>
        }
      />

      {/* Interactive Castle Header & Bubble-3D Titan One Logo */}
      <motion.div
        whileTap={{ scale: 0.95 }}
        onPointerDown={handleCastleTap}
        style={{
          position: "relative",
          zIndex: 12,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 6,
          padding: "0 18px",
          cursor: "pointer",
        }}
      >
        <motion.div
          animate={{ y: [0, -4, 0] }}
          transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
          className="titan-sticker-lg"
          style={{
            fontSize: 40,
            lineHeight: "42px",
            color: "#FFE14D",
            textAlign: "center",
          }}
        >
          MOMO LAND
        </motion.div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "4px 16px",
            borderRadius: 999,
            background: "linear-gradient(180deg, #F472B6 0%, #DB2777 100%)",
            border: "2.5px solid #FFFFFF",
            boxShadow: "0 3px 0 #9D174D",
          }}
        >
          <span
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 900,
              fontSize: 11,
              letterSpacing: "0.08em",
              color: "#FFFFFF",
            }}
          >
            DUNIA BERMAIN ANAK
          </span>
        </div>
      </motion.div>

      {/* Spacious Castle Window + 4 Pose Candy Islands */}
      <div
        style={{
          position: "relative",
          zIndex: 12,
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
          gap: 12,
          padding: "78px 18px 10px",
        }}
      >
        {[0, 2].map((rowStart) => (
          <div key={rowStart} style={{ display: "flex", gap: 14 }}>
            {ISLANDS.slice(rowStart, rowStart + 2).map((island) => (
              <motion.button
                key={island.id}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.91, y: 5 }}
                animate={{ y: [0, -5, 0] }}
                transition={{
                  y: { duration: 2.6, delay: island.delay, repeat: Infinity, ease: "easeInOut" },
                }}
                aria-label={island.title}
                onPointerDown={() => handleIslandTap(island.id, island.voice)}
                style={{
                  position: "relative",
                  flex: 1,
                  height: 152,
                  borderRadius: 28,
                  background: island.gradient,
                  border: "4px solid #FFFFFF",
                  boxShadow: `0 7px 0 ${island.lip}, 0 12px 20px ${island.shadowRgba}`,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "flex-end",
                  gap: 3,
                  padding: "8px 8px 13px",
                  overflow: "hidden",
                }}
              >
                <GlossBar insetX={16} top={5} height={11} opacity={0.42} />
                <img
                  src={island.image}
                  alt={island.title}
                  style={{ width: 92, height: 92, objectFit: "contain", position: "relative" }}
                />
                <div
                  className="titan-clean"
                  style={{
                    fontSize: 18,
                    color: "#FFFFFF",
                    textShadow: `0 2px 0 ${island.lip}`,
                    position: "relative",
                  }}
                >
                  {island.title}
                </div>
              </motion.button>
            ))}
          </div>
        ))}
      </div>

      {/* Sugar-Block Primary Glossy CTA */}
      <div style={{ position: "relative", zIndex: 14, padding: "4px 22px 22px" }}>
        <motion.button
          whileTap={{ scale: 0.93, y: 5 }}
          animate={{ scale: [1, 1.025, 1] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          onPointerDown={() => handleIslandTap("lesson-map", "Yey! Ayo mulai petualangan!")}
          style={{
            position: "relative",
            width: "100%",
            height: 60,
            borderRadius: 999,
            background: "linear-gradient(180deg, #38BDF8 0%, #0284C7 100%)",
            border: "4px solid #FFFFFF",
            boxShadow: "0 7px 0 #0369A1, 0 14px 24px rgba(3, 105, 161, 0.35)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 10,
            overflow: "hidden",
          }}
        >
          <GlossBar insetX={22} top={5} height={12} opacity={0.45} />
          <svg width="24" height="24" viewBox="0 0 24 24" fill="white" style={{ position: "relative" }}>
            <path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l10.86-6.86a1 1 0 0 0 0-1.7L9.52 4.29A1 1 0 0 0 8 5.14Z" />
          </svg>
          <span
            className="titan-clean"
            style={{
              fontSize: 24,
              color: "#FFFFFF",
              textShadow: "0 3px 0 #0369A1",
              position: "relative",
            }}
          >
            MULAI MAIN
          </span>
        </motion.button>
      </div>

      <GhostHandHint visible={showHint} x="50%" y="89%" />
    </div>
  );
};
