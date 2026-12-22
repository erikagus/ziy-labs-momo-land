import React, { useState } from "react";
import { motion } from "framer-motion";
import { GameTopBar } from "../components/GameTopBar";
import { GhostHandHint, useIdleHint } from "../components/GhostHandHint";
import { CrownIcon, GiftIcon } from "../components/Icons";
import { ConfettiBurst, GlossBar } from "../components/JuiceEffects";
import { ZiyLogo } from "../components/ZiyLogo";
import { ScreenId } from "../types";
import { playMelodyReward, playSquishPop, playTouchSparkle, speakId, unlockAudio } from "../utils/audio";
import { impactLight, impactMedium } from "../utils/haptics";
import { STICKERS } from "../utils/stickers";

interface HomeHubScreenProps {
  stars: number;
  unlockedStickersCount?: number;
  canOpenGift?: boolean;
  isGrandChampion?: boolean;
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

export const HomeHubScreen: React.FC<HomeHubScreenProps> = ({
  stars,
  unlockedStickersCount = 0,
  canOpenGift = false,
  isGrandChampion = false,
  onNavigate,
}) => {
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
          <motion.button
            whileTap={{ scale: 0.88, rotate: -6 }}
            onPointerDown={handleCastleTap}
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

        <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 2 }}>
          <motion.button
            whileTap={{ scale: 0.92, y: 2 }}
            onPointerDown={(e) => {
              e.stopPropagation();
              unlockAudio();
              playSquishPop();
              void impactLight();
              onNavigate("sticker-book");
            }}
            style={{
              position: "relative",
              display: "flex",
              alignItems: "center",
              gap: 6,
              padding: "5px 12px",
              borderRadius: 999,
              background: "linear-gradient(180deg, #FBBF24 0%, #D97706 100%)",
              border: "2.5px solid #FFFFFF",
              boxShadow: "0 3px 0 #92400E",
            }}
          >
            <GiftIcon size={14} color="#FFFFFF" />
            <span
              style={{
                fontFamily: "var(--font-display)",
                fontWeight: 900,
                fontSize: 11,
                color: "#FFFFFF",
                textShadow: "0 1.5px 0 #78350F",
              }}
            >
              Buku Stiker · {unlockedStickersCount}/{STICKERS.length}
            </span>
            {canOpenGift && (
              <motion.span
                animate={{ scale: [1, 1.12, 1] }}
                transition={{ duration: 1.2, repeat: Infinity }}
                style={{
                  padding: "1px 6px",
                  borderRadius: 999,
                  backgroundColor: "#E11D48",
                  border: "1.5px solid #FFFFFF",
                  fontFamily: "var(--font-display)",
                  fontWeight: 900,
                  fontSize: 9,
                  color: "#FFFFFF",
                }}
              >
                KADO BARU!
              </motion.span>
            )}
          </motion.button>

          {isGrandChampion && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 4,
                padding: "5px 10px",
                borderRadius: 999,
                backgroundColor: "#FEF3C7",
                border: "2.5px solid #FFFFFF",
                boxShadow: "0 3px 0 #B45309",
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
          gap: 10,
          padding: "10px 18px 6px",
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
                  height: 132,
                  borderRadius: 26,
                  background: island.gradient,
                  border: "4px solid #FFFFFF",
                  boxShadow: `0 7px 0 ${island.lip}, 0 12px 20px ${island.shadowRgba}`,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "flex-end",
                  gap: 2,
                  padding: "6px 8px 10px",
                  overflow: "hidden",
                }}
              >
                <GlossBar insetX={16} top={5} height={10} opacity={0.42} />
                <img
                  src={island.image}
                  alt={island.title}
                  style={{ width: 78, height: 78, objectFit: "contain", position: "relative" }}
                />
                <div
                  className="titan-clean"
                  style={{
                    fontSize: 17,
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

      {/* Sugar-Block Primary Glossy CTA Stack: MULAI MAIN + PILIH GAME */}
      <div
        style={{
          position: "relative",
          zIndex: 14,
          padding: "4px 22px 16px",
          display: "flex",
          flexDirection: "column",
          gap: 9,
        }}
      >
        <motion.button
          whileTap={{ scale: 0.93, y: 5 }}
          animate={{ scale: [1, 1.025, 1] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          onPointerDown={() => handleIslandTap("lesson-map", "Yey! Ayo mulai petualangan!")}
          style={{
            position: "relative",
            width: "100%",
            height: 54,
            borderRadius: 999,
            background: "linear-gradient(180deg, #38BDF8 0%, #0284C7 100%)",
            border: "4px solid #FFFFFF",
            boxShadow: "0 6px 0 #0369A1, 0 12px 22px rgba(3, 105, 161, 0.35)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 10,
            overflow: "hidden",
          }}
        >
          <GlossBar insetX={22} top={5} height={11} opacity={0.45} />
          <svg width="22" height="22" viewBox="0 0 24 24" fill="white" style={{ position: "relative" }}>
            <path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l10.86-6.86a1 1 0 0 0 0-1.7L9.52 4.29A1 1 0 0 0 8 5.14Z" />
          </svg>
          <span
            className="titan-clean"
            style={{
              fontSize: 22,
              color: "#FFFFFF",
              textShadow: "0 3px 0 #0369A1",
              position: "relative",
            }}
          >
            MULAI MAIN
          </span>
        </motion.button>

        <motion.button
          whileTap={{ scale: 0.94, y: 4 }}
          onPointerDown={() => handleIslandTap("games-grid", "Kita main game seru yuk!")}
          style={{
            position: "relative",
            width: "100%",
            height: 48,
            borderRadius: 999,
            background: "linear-gradient(180deg, #FBBF24 0%, #D97706 100%)",
            border: "3.5px solid #FFFFFF",
            boxShadow: "0 5px 0 #92400E, 0 10px 18px rgba(146, 64, 14, 0.28)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 9,
            overflow: "hidden",
          }}
        >
          <GlossBar insetX={22} top={4} height={9} opacity={0.42} />
          <svg width="20" height="20" viewBox="0 0 24 24" fill="white" style={{ position: "relative" }}>
            <rect x="3" y="3" width="8" height="8" rx="2.5" />
            <rect x="13" y="3" width="8" height="8" rx="2.5" />
            <rect x="3" y="13" width="8" height="8" rx="2.5" />
            <rect x="13" y="13" width="8" height="8" rx="2.5" />
          </svg>
          <span
            className="titan-clean"
            style={{
              fontSize: 19,
              color: "#FFFFFF",
              textShadow: "0 2.5px 0 #92400E",
              position: "relative",
            }}
          >
            PILIH GAME
          </span>
        </motion.button>
      </div>

      <GhostHandHint visible={showHint} x="50%" y="83%" />
    </div>
  );
};
