import React, { useState } from "react";
import { motion } from "framer-motion";
import { GameTopBar } from "../components/GameTopBar";
import { ToyButton, ToyCard, ToyVariant } from "../components/GameUI";
import { GhostHandHint, useIdleHint } from "../components/GhostHandHint";
import { CrownIcon, GiftIcon } from "../components/Icons";
import { ConfettiBurst } from "../components/JuiceEffects";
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
  variant: "green" | "purple" | "cyan" | "coral";
  lip: string;
  voice: string;
  delay: number;
}

const ISLANDS: IslandConfig[] = [
  {
    id: "lesson-map",
    title: "BELAJAR",
    image: "./assets/art/momo-island-belajar.png",
    variant: "green",
    lip: "#0F1F4B",
    voice: "Ayo belajar seru bareng Momo!",
    delay: 0,
  },
  {
    id: "games-grid",
    title: "MAIN",
    image: "./assets/art/koko-island-main.png",
    variant: "purple",
    lip: "#0F1F4B",
    voice: "Kita main game seru yuk!",
    delay: 0.2,
  },
  {
    id: "tap-object",
    title: "TEBAK",
    image: "./assets/art/piko-island-tebak.png",
    variant: "cyan",
    lip: "#0F1F4B",
    voice: "Ayo main tebak gambar!",
    delay: 0.4,
  },
  {
    id: "coloring",
    title: "MEWARNAI",
    image: "./assets/art/lulu-island-mewarnai.png",
    variant: "coral",
    lip: "#0F1F4B",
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
          <ToyButton
            variant={"gold" as ToyVariant}
            size="sm"
            onPointerDown={(e) => {
              e.stopPropagation();
              unlockAudio();
              playSquishPop();
              void impactLight();
              onNavigate("sticker-book");
            }}
          >
            <GiftIcon size={14} color="#FFFFFF" />
            <span style={{ fontFamily: "var(--font-display)", fontWeight: 900, fontSize: 11.5 }}>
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
                  border: "1.5px solid #0F1F4B",
                  fontFamily: "var(--font-display)",
                  fontWeight: 900,
                  fontSize: 9,
                  color: "#FFFFFF",
                }}
              >
                KADO BARU!
              </motion.span>
            )}
          </ToyButton>

          {isGrandChampion && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 4,
                padding: "5px 10px",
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
              <ToyCard
                key={island.id}
                variant={island.variant}
                animate={{ y: [0, -5, 0] }}
                transition={{
                  y: { duration: 2.6, delay: island.delay, repeat: Infinity, ease: "easeInOut" },
                }}
                aria-label={island.title}
                onPointerDown={() => handleIslandTap(island.id, island.voice)}
                style={{ flex: 1, height: 134 }}
              >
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
                    textShadow: `1.5px 0 0 ${island.lip}, -1.5px 0 0 ${island.lip}, 0 1.5px 0 ${island.lip}, 0 -1.5px 0 ${island.lip}, 0 2.5px 0 ${island.lip}`,
                    position: "relative",
                  }}
                >
                  {island.title}
                </div>
              </ToyCard>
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
        <ToyButton
          variant="cyan"
          size="lg"
          fullWidth
          sheen
          pulse
          onPointerDown={() => handleIslandTap("lesson-map", "Yey! Ayo mulai petualangan!")}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="white" style={{ filter: "drop-shadow(0 2px 0 #0F1F4B)" }}>
            <path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l10.86-6.86a1 1 0 0 0 0-1.7L9.52 4.29A1 1 0 0 0 8 5.14Z" />
          </svg>
          <span style={{ fontSize: 22 }}>MULAI MAIN</span>
        </ToyButton>

        <ToyButton
          variant="gold"
          size="md"
          fullWidth
          onPointerDown={() => handleIslandTap("games-grid", "Kita main game seru yuk!")}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="white" style={{ filter: "drop-shadow(0 2px 0 #0F1F4B)" }}>
            <rect x="3" y="3" width="8" height="8" rx="2.5" />
            <rect x="13" y="3" width="8" height="8" rx="2.5" />
            <rect x="3" y="13" width="8" height="8" rx="2.5" />
            <rect x="13" y="13" width="8" height="8" rx="2.5" />
          </svg>
          <span style={{ fontSize: 19 }}>PILIH GAME</span>
        </ToyButton>
      </div>

      <GhostHandHint visible={showHint} x="50%" y="83%" />
    </div>
  );
};
