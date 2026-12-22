import React from "react";
import { motion } from "framer-motion";
import { GameTopBar } from "../components/GameTopBar";
import { StarIcon } from "../components/Icons";
import { GlossBar } from "../components/JuiceEffects";
import { ScreenId } from "../types";
import { playSquishPop, playTouchSparkle, speakId, unlockAudio } from "../utils/audio";
import { impactMedium } from "../utils/haptics";

interface GamesGridScreenProps {
  stars: number;
  onSelectScreen: (screen: ScreenId) => void;
  onBack: () => void;
  onOpenSettings: () => void;
}

interface GameTile {
  id: ScreenId;
  title: string;
  tag: string;
  tagColor: string;
  gradient: string;
  lip: string;
  preview: React.ReactNode;
  voice: string;
}

export const GamesGridScreen: React.FC<GamesGridScreenProps> = ({
  stars,
  onSelectScreen,
  onBack,
  onOpenSettings,
}) => {
  const tiles: GameTile[] = [
    {
      id: "odd-one-out",
      title: "CARI BEDA",
      tag: "LOGIKA",
      tagColor: "#15803D",
      gradient: "linear-gradient(180deg, #4ADE80 0%, #16A34A 100%)",
      lip: "#14532D",
      voice: "Ayo cari yang beda!",
      preview: (
        <img
          src="./assets/art/thumb-cari-beda.png"
          alt="Cari Beda"
          style={{
            width: 96,
            height: 74,
            borderRadius: 14,
            border: "3px solid #FFFFFF",
            objectFit: "cover",
          }}
        />
      ),
    },
    {
      id: "tap-object",
      title: "TEBAK GAMBAR",
      tag: "KOSAKATA",
      tagColor: "#92400E",
      gradient: "linear-gradient(180deg, #F59E0B 0%, #D97706 100%)",
      lip: "#92400E",
      voice: "Ayo tebak gambar!",
      preview: (
        <div
          style={{
            display: "flex",
            gap: 6,
            padding: 6,
            borderRadius: 16,
            backgroundColor: "rgba(255,255,255,0.28)",
          }}
        >
          <img
            src="./assets/art/quiz-pesawat.png"
            alt="Pesawat"
            style={{ width: 42, height: 42, borderRadius: 10, border: "2px solid #FFFFFF", objectFit: "cover" }}
          />
          <img
            src="./assets/art/quiz-bintang.png"
            alt="Bintang"
            style={{ width: 42, height: 42, borderRadius: 10, border: "2px solid #FFFFFF", objectFit: "cover" }}
          />
        </div>
      ),
    },
    {
      id: "drag-habitat",
      title: "RUMAH HEWAN",
      tag: "HABITAT",
      tagColor: "#9F1239",
      gradient: "linear-gradient(180deg, #FB7185 0%, #E11D48 100%)",
      lip: "#9F1239",
      voice: "Yuk antar hewan ke rumahnya!",
      preview: (
        <div
          style={{
            display: "flex",
            gap: 6,
            padding: 6,
            borderRadius: 16,
            backgroundColor: "rgba(255,255,255,0.24)",
          }}
        >
          <img
            src="./assets/art/card-habitat-forest.png"
            alt="Hutan"
            style={{ width: 42, height: 42, borderRadius: 10, border: "2px solid #FFFFFF", objectFit: "cover" }}
          />
          <img
            src="./assets/art/animal-monyet.png"
            alt="Monyet"
            style={{ width: 42, height: 42, borderRadius: 10, border: "2px solid #FFFFFF", backgroundColor: "#FFFFFF", objectFit: "contain" }}
          />
        </div>
      ),
    },
    {
      id: "match-card",
      title: "COCOK KARTU",
      tag: "INGATAN",
      tagColor: "#1E40AF",
      gradient: "linear-gradient(180deg, #60A5FA 0%, #2563EB 100%)",
      lip: "#1E40AF",
      voice: "Yuk cocokkan kartu!",
      preview: (
        <div
          style={{
            display: "flex",
            gap: 6,
            padding: 6,
            borderRadius: 16,
            backgroundColor: "rgba(255,255,255,0.24)",
          }}
        >
          <img
            src="./assets/art/momo-portrait-happy.png"
            alt="Momo"
            style={{ width: 42, height: 44, borderRadius: 10, border: "2px solid #FFFFFF", objectFit: "cover" }}
          />
          <img
            src="./assets/art/piko-portrait-excited.png"
            alt="Piko"
            style={{ width: 42, height: 44, borderRadius: 10, border: "2px solid #FFFFFF", objectFit: "cover" }}
          />
        </div>
      ),
    },
    {
      id: "count-fun",
      title: "BERHITUNG",
      tag: "ANGKA",
      tagColor: "#9A3412",
      gradient: "linear-gradient(180deg, #FB923C 0%, #EA580C 100%)",
      lip: "#9A3412",
      voice: "Ayo berhitung bersama!",
      preview: (
        <img
          src="./assets/art/thumb-berhitung.png"
          alt="Berhitung"
          style={{
            width: 82,
            height: 70,
            borderRadius: 14,
            border: "3px solid #FFFFFF",
            objectFit: "cover",
          }}
        />
      ),
    },
    {
      id: "space-pop",
      title: "ROKET BINTANG",
      tag: "ANGKASA",
      tagColor: "#5B21B6",
      gradient: "linear-gradient(180deg, #C084FC 0%, #7C3AED 100%)",
      lip: "#4C1D95",
      voice: "Yuk luncurkan roket ke angkasa!",
      preview: (
        <div
          style={{
            display: "flex",
            gap: 6,
            padding: 6,
            borderRadius: 16,
            backgroundColor: "rgba(255,255,255,0.24)",
          }}
        >
          <img
            src="./assets/art/quiz-roket.png"
            alt="Roket"
            style={{ width: 42, height: 42, borderRadius: 10, border: "2px solid #FFFFFF", objectFit: "cover" }}
          />
          <img
            src="./assets/art/quiz-bintang.png"
            alt="Bintang"
            style={{ width: 42, height: 42, borderRadius: 10, border: "2px solid #FFFFFF", objectFit: "cover" }}
          />
        </div>
      ),
    },
    {
      id: "color-pop",
      title: "BALON WARNA",
      tag: "WARNA",
      tagColor: "#9F1239",
      gradient: "linear-gradient(180deg, #FB7185 0%, #E11D48 100%)",
      lip: "#9F1239",
      voice: "Ayo main balon warna!",
      preview: (
        <div
          style={{
            display: "flex",
            gap: 6,
            padding: 6,
            borderRadius: 16,
            backgroundColor: "rgba(255,255,255,0.24)",
          }}
        >
          <img
            src="./assets/dev-kit/balloon-coral.png"
            alt="Balon Merah"
            style={{ width: 42, height: 44, objectFit: "contain" }}
          />
          <img
            src="./assets/dev-kit/balloon-yellow.png"
            alt="Balon Kuning"
            style={{ width: 42, height: 44, objectFit: "contain" }}
          />
        </div>
      ),
    },
    {
      id: "shadow-match",
      title: "TEBAK BAYANGAN",
      tag: "SILUET",
      tagColor: "#312E81",
      gradient: "linear-gradient(180deg, #818CF8 0%, #4F46E5 100%)",
      lip: "#312E81",
      voice: "Ayo tebak bayangan!",
      preview: (
        <div
          style={{
            display: "flex",
            gap: 6,
            padding: 6,
            borderRadius: 16,
            backgroundColor: "rgba(255,255,255,0.24)",
          }}
        >
          <img
            src="./assets/art/animal-penguin.png"
            alt="Bayangan"
            style={{ width: 42, height: 42, objectFit: "contain", filter: "brightness(0)" }}
          />
          <img
            src="./assets/art/animal-penguin.png"
            alt="Penguin"
            style={{ width: 42, height: 42, objectFit: "contain" }}
          />
        </div>
      ),
    },
    {
      id: "pattern-train",
      title: "KERETA POLA",
      tag: "POLA",
      tagColor: "#92400E",
      gradient: "linear-gradient(180deg, #FBBF24 0%, #D97706 100%)",
      lip: "#92400E",
      voice: "Ayo lengkapi kereta pola!",
      preview: (
        <div
          style={{
            display: "flex",
            gap: 6,
            padding: 6,
            borderRadius: 16,
            backgroundColor: "rgba(255,255,255,0.24)",
          }}
        >
          <img
            src="./assets/art/quiz-kereta.png"
            alt="Kereta"
            style={{ width: 42, height: 42, borderRadius: 10, border: "2px solid #FFFFFF", objectFit: "cover" }}
          />
          <img
            src="./assets/art/quiz-apel.png"
            alt="Apel"
            style={{ width: 42, height: 42, borderRadius: 10, border: "2px solid #FFFFFF", objectFit: "cover" }}
          />
        </div>
      ),
    },
    {
      id: "piano-rainbow",
      title: "PIANO PELANGI",
      tag: "MUSIK",
      tagColor: "#065F46",
      gradient: "linear-gradient(180deg, #34D399 0%, #059669 100%)",
      lip: "#064E3B",
      voice: "Ayo main piano pelangi!",
      preview: (
        <div
          style={{
            display: "flex",
            gap: 5,
            padding: 6,
            borderRadius: 16,
            backgroundColor: "rgba(255,255,255,0.24)",
            alignItems: "flex-end",
            height: 54,
          }}
        >
          {["#FB7185", "#FB923C", "#FACC15", "#4ADE80", "#38BDF8", "#C084FC"].map((c, i) => (
            <div
              key={c}
              style={{
                width: 11,
                height: 40 - i * 4,
                borderRadius: 4,
                backgroundColor: c,
                border: "1.5px solid #FFFFFF",
              }}
            />
          ))}
        </div>
      ),
    },
  ];

  const handleOpen = (screenId: ScreenId, voice: string) => {
    unlockAudio();
    playSquishPop();
    playTouchSparkle(0.6);
    void impactMedium();
    speakId(voice);
    onSelectScreen(screenId);
  };

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        backgroundColor: "#10B981",
        backgroundImage:
          'linear-gradient(180deg, rgba(16,185,129,0.56) 0%, rgba(5,150,105,0.52) 100%), url("./assets/art/bg-level-map.png")',
        backgroundSize: "cover",
        backgroundPosition: "center",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
    >
      <GameTopBar
        stars={stars}
        title="PILIH GAME"
        titleColor="#FFE14D"
        titleShadow="#1E1B4B"
        onBack={onBack}
        onOpenSettings={onOpenSettings}
      />

      {/* Promo Ribbon */}
      <div style={{ display: "flex", justifyContent: "center", padding: "0 24px 8px" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            padding: "5px 16px",
            borderRadius: 999,
            background: "linear-gradient(180deg, #F472B6 0%, #DB2777 100%)",
            border: "3px solid #FFFFFF",
            boxShadow: "0 4px 0 #9D174D",
          }}
        >
          <StarIcon size={14} color="#FEF08A" />
          <span
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 900,
              fontSize: 12,
              letterSpacing: "0.06em",
              color: "#FFFFFF",
            }}
          >
            11 GAME GRATIS TERBUKA!
          </span>
        </div>
      </div>

      {/* 3x2 Glossy Candy Game Cards */}
      <div
        className="hide-scrollbar"
        style={{
          flex: 1,
          padding: "2px 16px 8px",
          display: "flex",
          flexDirection: "column",
          gap: 10,
          overflowY: "auto",
        }}
      >
        {Array.from({ length: Math.ceil(tiles.length / 2) }, (_, rowIdx) => rowIdx * 2).map((rowStart) => (
          <div key={rowStart} style={{ display: "flex", gap: 12, flexShrink: 0, minHeight: 146 }}>
            {tiles.slice(rowStart, rowStart + 2).map((tile) => (
              <motion.button
                key={tile.id}
                whileTap={{ scale: 0.92, y: 4 }}
                onPointerDown={() => handleOpen(tile.id, tile.voice)}
                style={{
                  position: "relative",
                  flex: 1,
                  borderRadius: 24,
                  background: tile.gradient,
                  border: "4px solid #FFFFFF",
                  boxShadow: `0 6px 0 ${tile.lip}, 0 10px 18px rgba(18, 21, 31, 0.18)`,
                  padding: "12px 8px 10px",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "space-between",
                  overflow: "hidden",
                }}
              >
                <GlossBar insetX={14} top={4} height={9} opacity={0.42} />
                <div
                  className="titan-clean"
                  style={{
                    fontSize: 15,
                    lineHeight: "17px",
                    textAlign: "center",
                    color: "#FFFFFF",
                    textShadow: `1.5px 0 0 ${tile.lip}, -1.5px 0 0 ${tile.lip}, 0 1.5px 0 ${tile.lip}, 0 -1.5px 0 ${tile.lip}, 0 3px 0 ${tile.lip}`,
                    position: "relative",
                  }}
                >
                  {tile.title}
                </div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
                  {tile.preview}
                </div>
                <div
                  style={{
                    padding: "3px 10px",
                    borderRadius: 999,
                    backgroundColor: "#FFFFFF",
                    fontFamily: "var(--font-display)",
                    fontWeight: 900,
                    fontSize: 10,
                    color: tile.tagColor,
                    position: "relative",
                  }}
                >
                  {tile.tag}
                </div>
              </motion.button>
            ))}
          </div>
        ))}
      </div>

      {/* Bottom Bonus Row: MEWARNAI & PETA LEVEL */}
      <div style={{ display: "flex", gap: 12, padding: "6px 16px 16px" }}>
        <motion.button
          whileTap={{ scale: 0.93, y: 4 }}
          onPointerDown={() => handleOpen("coloring", "Ayo mewarnai bareng Lulu!")}
          style={{
            position: "relative",
            flex: 1,
            height: 76,
            padding: "8px 10px",
            borderRadius: 22,
            background: "linear-gradient(180deg, #FB7185 0%, #E11D48 100%)",
            border: "4px solid #FFFFFF",
            boxShadow: "0 6px 0 #9F1239",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            overflow: "hidden",
          }}
        >
          <GlossBar insetX={14} top={4} height={8} opacity={0.4} />
          <img
            src="./assets/art/lulu-island-mewarnai.png"
            alt="Mewarnai"
            style={{ width: 46, height: 46, objectFit: "contain", position: "relative" }}
          />
          <span
            className="titan-clean"
            style={{
              fontSize: 14,
              color: "#FFFFFF",
              textShadow: "0 2px 0 #9F1239",
              whiteSpace: "nowrap",
              position: "relative",
            }}
          >
            MEWARNAI
          </span>
        </motion.button>

        <motion.button
          whileTap={{ scale: 0.93, y: 4 }}
          onPointerDown={() => handleOpen("lesson-map", "Yuk buka peta level!")}
          style={{
            position: "relative",
            flex: 1,
            height: 76,
            padding: "8px 10px",
            borderRadius: 22,
            background: "linear-gradient(180deg, #2DD4BF 0%, #0D9488 100%)",
            border: "4px solid #FFFFFF",
            boxShadow: "0 6px 0 #115E59",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            overflow: "hidden",
          }}
        >
          <GlossBar insetX={14} top={4} height={8} opacity={0.4} />
          <img
            src="./assets/art/momo-explorer-map.png"
            alt="Peta Level"
            style={{ width: 46, height: 46, objectFit: "contain", position: "relative" }}
          />
          <span
            className="titan-clean"
            style={{
              fontSize: 14,
              color: "#FFFFFF",
              textShadow: "0 2px 0 #115E59",
              whiteSpace: "nowrap",
              position: "relative",
            }}
          >
            PETA 15 LEVEL
          </span>
        </motion.button>
      </div>
    </div>
  );
};
