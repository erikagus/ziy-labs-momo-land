import React from "react";
import { motion } from "framer-motion";
import { SideLocomotiveSvg, SideWagonBaseSvg } from "../components/CandyTrainArt";
import { CandyGlint, ToyIconButton } from "../components/GameUI";
import { StarIcon } from "../components/Icons";
import { ScreenId } from "../types";
import { playSquishPop, playStarFly, playTouchSparkle, speakId, unlockAudio } from "../utils/audio";
import { impactLight, impactMedium } from "../utils/haptics";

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
  isNew?: boolean;
  preview: React.ReactNode;
  voice: string;
}

const SCENE_BASE: React.CSSProperties = {
  position: "relative",
  width: "100%",
  height: 92,
  borderRadius: 11,
  overflow: "hidden",
  border: "2px solid #FDE68A",
  boxShadow: "inset 0 1px 4px rgba(120,53,15,0.14)",
  backgroundColor: "#E0F2FE",
  flexShrink: 0,
};

export const GamesGridScreen: React.FC<GamesGridScreenProps> = ({
  stars,
  onSelectScreen,
  onBack,
  onOpenSettings,
}) => {
  const tiles: GameTile[] = [
    {
      id: "odd-one-out",
      title: "Cari Beda",
      tag: "LOGIKA",
      voice: "Ayo cari yang beda!",
      preview: (
        <div style={SCENE_BASE}>
          <img
            src="./assets/art/thumb-cari-beda.png"
            alt="Cari Beda"
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </div>
      ),
    },
    {
      id: "tap-object",
      title: "Tebak Gambar",
      tag: "KATA",
      voice: "Ayo tebak gambar!",
      preview: (
        <div
          style={{
            ...SCENE_BASE,
            backgroundImage: 'url("./assets/art/bg-quiz-purple.webp")',
            backgroundSize: "cover",
            backgroundPosition: "center",
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "center",
          }}
        >
          <img
            src="./assets/art/quiz-pesawat.png"
            alt="Pesawat"
            style={{
              position: "absolute",
              top: 7,
              left: 8,
              width: 34,
              height: 34,
              borderRadius: 9,
              border: "2px solid #FFFFFF",
              objectFit: "cover",
              transform: "rotate(-10deg)",
              boxShadow: "0 3px 6px rgba(0,0,0,0.25)",
            }}
          />
          <img
            src="./assets/art/quiz-apel.png"
            alt="Apel"
            style={{
              position: "absolute",
              top: 9,
              right: 8,
              width: 34,
              height: 34,
              borderRadius: 9,
              border: "2px solid #FFFFFF",
              objectFit: "cover",
              transform: "rotate(10deg)",
              boxShadow: "0 3px 6px rgba(0,0,0,0.25)",
            }}
          />
          <img
            src="./assets/art/piko-island-tebak.png"
            alt="Piko"
            style={{
              width: 74,
              height: 74,
              objectFit: "contain",
              position: "relative",
              filter: "drop-shadow(0 4px 6px rgba(0,0,0,0.28))",
            }}
          />
        </div>
      ),
    },
    {
      id: "drag-habitat",
      title: "Rumah Hewan",
      tag: "HABITAT",
      voice: "Yuk antar hewan ke rumahnya!",
      preview: (
        <div style={{ ...SCENE_BASE, display: "flex" }}>
          <div style={{ position: "relative", flex: 1, overflow: "hidden" }}>
            <img
              src="./assets/art/card-habitat-forest.webp"
              alt="Hutan"
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
            <img
              src="./assets/art/animal-dino.png"
              alt="Dino"
              style={{
                position: "absolute",
                bottom: 2,
                left: "50%",
                transform: "translateX(-50%)",
                width: 46,
                height: 46,
                objectFit: "contain",
                filter: "drop-shadow(0 3px 5px rgba(0,0,0,0.3))",
              }}
            />
          </div>
          <div style={{ width: 2, backgroundColor: "#FFFFFF", zIndex: 2 }} />
          <div style={{ position: "relative", flex: 1, overflow: "hidden" }}>
            <img
              src="./assets/art/card-habitat-ocean.webp"
              alt="Laut"
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
            <img
              src="./assets/art/animal-gurita.png"
              alt="Gurita"
              style={{
                position: "absolute",
                bottom: 2,
                left: "50%",
                transform: "translateX(-50%)",
                width: 44,
                height: 44,
                objectFit: "contain",
                filter: "drop-shadow(0 3px 5px rgba(0,0,0,0.3))",
              }}
            />
          </div>
        </div>
      ),
    },
    {
      id: "match-card",
      title: "Cocok Kartu",
      tag: "MEMORI",
      voice: "Yuk cocokkan kartu!",
      preview: (
        <div
          style={{
            ...SCENE_BASE,
            backgroundImage: 'url("./assets/art/bg-honeycomb.webp")',
            backgroundSize: "cover",
            backgroundPosition: "center",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 6,
          }}
        >
          <img
            src="./assets/art/momo-portrait-happy.png"
            alt="Momo"
            style={{
              width: 52,
              height: 58,
              borderRadius: 10,
              border: "3px solid #FFFFFF",
              objectFit: "cover",
              transform: "rotate(-8deg)",
              boxShadow: "0 4px 8px rgba(120,53,15,0.28)",
            }}
          />
          <img
            src="./assets/art/koko-portrait-giggle.png"
            alt="Koko"
            style={{
              width: 52,
              height: 58,
              borderRadius: 10,
              border: "3px solid #FFFFFF",
              objectFit: "cover",
              transform: "rotate(7deg)",
              boxShadow: "0 4px 8px rgba(120,53,15,0.28)",
            }}
          />
        </div>
      ),
    },
    {
      id: "count-fun",
      title: "Berhitung",
      tag: "ANGKA",
      voice: "Ayo berhitung bersama!",
      preview: (
        <div style={SCENE_BASE}>
          <img
            src="./assets/art/thumb-berhitung.png"
            alt="Berhitung"
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </div>
      ),
    },
    {
      id: "space-pop",
      title: "Roket Bintang",
      tag: "ROKET",
      voice: "Yuk luncurkan roket ke angkasa!",
      preview: (
        <div
          style={{
            ...SCENE_BASE,
            backgroundImage: 'url("./assets/art/bg-space-galaxy.webp")',
            backgroundSize: "cover",
            backgroundPosition: "center",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <img
            src="./assets/art/bintang-space-cutout.png"
            alt="Bintang"
            style={{
              position: "absolute",
              top: 6,
              left: 10,
              width: 32,
              height: 32,
              objectFit: "contain",
              filter: "drop-shadow(0 2px 6px rgba(250,204,21,0.65))",
            }}
          />
          <img
            src="./assets/art/bintang-space-cutout.png"
            alt="Bintang"
            style={{
              position: "absolute",
              bottom: 8,
              right: 12,
              width: 28,
              height: 28,
              objectFit: "contain",
              filter: "drop-shadow(0 2px 6px rgba(250,204,21,0.65))",
            }}
          />
          <img
            src="./assets/art/roket-space-cutout.png"
            alt="Roket"
            style={{
              width: 72,
              height: 72,
              objectFit: "contain",
              transform: "rotate(-10deg)",
              filter: "drop-shadow(0 4px 10px rgba(0,0,0,0.35))",
            }}
          />
        </div>
      ),
    },
    {
      id: "color-pop",
      title: "Balon Warna",
      tag: "WARNA",
      isNew: true,
      voice: "Ayo main balon warna!",
      preview: (
        <div
          style={{
            ...SCENE_BASE,
            backgroundImage: 'url("./assets/bg-balon-empty.jpg")',
            backgroundSize: "cover",
            backgroundPosition: "center",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <img
            src="./assets/dev-kit/balloon-coral.png"
            alt="Balon Merah"
            style={{ width: 38, height: 48, objectFit: "contain", marginRight: -10, transform: "translateY(-4px) rotate(-10deg)" }}
          />
          <img
            src="./assets/dev-kit/balloon-yellow.png"
            alt="Balon Kuning"
            style={{ width: 42, height: 52, objectFit: "contain", zIndex: 2, transform: "translateY(-8px)" }}
          />
          <img
            src="./assets/dev-kit/balloon-mint.png"
            alt="Balon Hijau"
            style={{ width: 38, height: 48, objectFit: "contain", marginLeft: -10, transform: "translateY(-2px) rotate(9deg)" }}
          />
          <img
            src="./assets/dev-kit/balloon-lavender.png"
            alt="Balon Ungu"
            style={{ width: 34, height: 44, objectFit: "contain", marginLeft: -10, transform: "translateY(4px) rotate(14deg)" }}
          />
        </div>
      ),
    },
    {
      id: "shadow-match",
      title: "Tebak Bayangan",
      tag: "SILUET",
      isNew: true,
      voice: "Ayo tebak bayangan!",
      preview: (
        <div
          style={{
            ...SCENE_BASE,
            backgroundImage: 'url("./assets/art/bg-dino-island.webp")',
            backgroundSize: "cover",
            backgroundPosition: "center",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <img
            src="./assets/art/animal-gajah.png"
            alt="Bayangan Gajah"
            style={{
              width: 72,
              height: 72,
              objectFit: "contain",
              filter: "brightness(0) drop-shadow(0 3px 6px rgba(0,0,0,0.28))",
            }}
          />
          <div
            className="titan-clean"
            style={{
              position: "absolute",
              top: 6,
              right: 8,
              width: 24,
              height: 24,
              borderRadius: 999,
              backgroundColor: "#FDE047",
              border: "2px solid #FFFFFF",
              boxShadow: "0 2px 0 #B45309",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 13,
              color: "#78350F",
            }}
          >
            ?
          </div>
        </div>
      ),
    },
    {
      id: "pattern-train",
      title: "Kereta Pola",
      tag: "POLA",
      isNew: true,
      voice: "Ayo lengkapi kereta pola!",
      preview: (
        <div
          style={{
            ...SCENE_BASE,
            backgroundImage: 'url("./assets/bg-cilukba-empty.jpg")',
            backgroundSize: "cover",
            backgroundPosition: "center",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "flex-end",
            paddingBottom: 6,
          }}
        >
          <div style={{ display: "flex", alignItems: "flex-end", gap: 0 }}>
            <SideLocomotiveSvg width={66} />
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginLeft: -2 }}>
              <div
                style={{
                  width: 30,
                  height: 30,
                  marginBottom: -5,
                  borderRadius: 8,
                  backgroundColor: "#FFFFFF",
                  border: "2px solid #93C5FD",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: 2,
                  zIndex: 2,
                }}
              >
                <img
                  src="./assets/art/animal-penguin.png"
                  alt="Penguin"
                  style={{ width: "100%", height: "100%", objectFit: "contain" }}
                />
              </div>
              <SideWagonBaseSvg width={46} color="blue" />
            </div>
          </div>
          <div
            style={{
              width: "88%",
              height: 5,
              borderRadius: 999,
              background: "linear-gradient(180deg, #CBD5E1 0%, #64748B 100%)",
              border: "1px solid #334155",
              marginTop: -2,
            }}
          />
        </div>
      ),
    },
    {
      id: "bubble-wash",
      title: "Mandi Busa",
      tag: "SERU",
      isNew: true,
      voice: "Kita main game seru yuk!",
      preview: (
        <div
          style={{
            ...SCENE_BASE,
            backgroundImage: 'url("./assets/art/bg-bath-room-front.webp")',
            backgroundSize: "cover",
            backgroundPosition: "center 68%",
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "center",
            padding: "4px 6px 6px",
          }}
        >
          <img
            src="./assets/art/toy-duck.png"
            alt="Bebek"
            style={{
              width: 30,
              height: 30,
              objectFit: "contain",
              marginRight: -10,
              marginBottom: 4,
              zIndex: 2,
              filter: "drop-shadow(0 3px 4px rgba(15,31,75,0.22))",
            }}
          />
          <img
            src="./assets/koko-dino.png"
            alt="Koko"
            style={{ width: 58, height: 58, objectFit: "contain", zIndex: 1 }}
          />
          <img
            src="./assets/art/toy-loofah.png"
            alt="Loofah"
            style={{
              width: 34,
              height: 34,
              objectFit: "contain",
              marginLeft: -10,
              marginBottom: 14,
              zIndex: 2,
              filter: "drop-shadow(0 3px 4px rgba(15,31,75,0.22))",
            }}
          />
          <div
            style={{
              position: "absolute",
              top: 8,
              left: 10,
              width: 14,
              height: 14,
              borderRadius: 999,
              background: "radial-gradient(circle at 30% 30%, #FFFFFF 0%, rgba(186,230,253,0.75) 100%)",
              border: "1.5px solid #FFFFFF",
            }}
          />
          <div
            style={{
              position: "absolute",
              top: 14,
              right: 12,
              width: 18,
              height: 18,
              borderRadius: 999,
              background: "radial-gradient(circle at 30% 30%, #FFFFFF 0%, rgba(252,231,243,0.8) 100%)",
              border: "1.5px solid #FFFFFF",
            }}
          />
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
        background:
          "repeating-linear-gradient(90deg, #FDE047 0px, #FDE047 46px, #FEF08A 46px, #FEF08A 92px)",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
    >
      {/* Warm Cartoon Wooden Top Header Bar */}
      <div
        style={{
          position: "relative",
          zIndex: 20,
          padding: "12px 14px",
          background: "linear-gradient(180deg, #E29450 0%, #C6712E 100%)",
          borderBottom: "4px solid #8C4716",
          boxShadow: "0 4px 10px rgba(120, 53, 15, 0.25)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
          flexShrink: 0,
        }}
      >
        <ToyIconButton
          variant="wood"
          size={40}
          aria-label="Kembali"
          onPointerDown={() => {
            unlockAudio();
            playSquishPop();
            void impactLight();
            onBack();
          }}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M15 18L9 12L15 6" />
          </svg>
        </ToyIconButton>

        <div
          className="titan-clean"
          style={{
            fontSize: 22,
            color: "#FFFFFF",
            letterSpacing: "0.03em",
            textShadow:
              "2px 0 0 #7C3B10, -2px 0 0 #7C3B10, 0 2px 0 #7C3B10, 0 -2px 0 #7C3B10, 0 3.5px 0 #5C2808",
          }}
        >
          PILIH GAME
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <motion.button
            key={stars}
            initial={{ scale: 1.18 }}
            animate={{ scale: 1 }}
            whileTap={{ scale: 0.92 }}
            onPointerDown={() => {
              unlockAudio();
              playStarFly();
              void impactLight();
            }}
            aria-label={`Jumlah Bintang ${stars}`}
            style={{
              height: 34,
              padding: "0 10px 0 7px",
              borderRadius: 999,
              backgroundColor: "#FFFBEB",
              border: "2.5px solid #FDE047",
              boxShadow: "0 3px 0 #8C4716",
              display: "flex",
              alignItems: "center",
              gap: 4,
            }}
          >
            <StarIcon size={17} color="#FACC15" strokeColor="#EA580C" />
            <span
              style={{
                fontFamily: "var(--font-display)",
                fontSize: 14,
                fontWeight: 900,
                color: "#7C3B10",
                lineHeight: 1,
              }}
            >
              {stars}
            </span>
          </motion.button>

          <ToyIconButton
            variant="wood"
            size={40}
            aria-label="Pengaturan Orang Tua"
            onPointerDown={() => {
              unlockAudio();
              playSquishPop();
              void impactLight();
              onOpenSettings();
            }}
          >
            <svg width="19" height="19" viewBox="0 0 24 24" fill="#FFFFFF">
              <path d="M19.14 12.94c.04-.31.06-.63.06-.94s-.02-.63-.06-.94l2.03-1.58a.5.5 0 0 0 .12-.64l-1.92-3.32a.5.5 0 0 0-.6-.22l-2.39.96a7.1 7.1 0 0 0-1.63-.94l-.36-2.54a.48.48 0 0 0-.48-.41h-3.84a.48.48 0 0 0-.48.41l-.36 2.54c-.59.24-1.13.56-1.63.94l-2.39-.96a.5.5 0 0 0-.6.22L2.71 8.84a.5.5 0 0 0 .12.64l2.03 1.58c-.04.31-.06.63-.06.94s.02.63.06.94l-2.03 1.58a.5.5 0 0 0-.12.64l1.92 3.32a.5.5 0 0 0 .6.22l2.39-.96c.5.38 1.04.7 1.63.94l.36 2.54c.05.24.25.41.48.41h3.84c.24 0 .44-.17.48-.41l.36-2.54c.59-.24 1.13-.56 1.63-.94l2.39.96a.5.5 0 0 0 .6-.22l1.92-3.32a.5.5 0 0 0-.12-.64l-2.03-1.58ZM12 15.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7Z" />
            </svg>
          </ToyIconButton>
        </div>
      </div>

      {/* Scrollable 2-Column White Art-Easel Cards on Wooden Stands */}
      <div
        className="hide-scrollbar"
        style={{
          flex: 1,
          overflowY: "auto",
          WebkitOverflowScrolling: "touch",
          padding: "16px 12px 18px",
          display: "grid",
          gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr)",
          columnGap: 12,
          rowGap: 18,
          alignContent: "start",
        }}
      >
        {tiles.map((tile) => (
          <motion.button
            key={tile.id}
            whileTap={{ scale: 0.94, y: 3 }}
            onPointerDown={() => handleOpen(tile.id, tile.voice)}
            aria-label={`Main ${tile.title}`}
            style={{
              position: "relative",
              width: "100%",
              minWidth: 0,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              padding: 0,
              cursor: "pointer",
            }}
          >
            {/* White Rounded Easel Board */}
            <div
              style={{
                position: "relative",
                width: "92%",
                minWidth: 0,
                backgroundColor: "#FFFFFF",
                borderRadius: "18px 18px 8px 8px",
                padding: "10px 9px 11px",
                boxShadow: "0 4px 12px rgba(120, 53, 15, 0.14)",
                border: "2px solid #FFFBEB",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 8,
                overflow: "hidden",
                zIndex: 2,
              }}
            >
              {/* Diagonal Corner Ribbon for New Games */}
              {tile.isNew && (
                <div
                  style={{
                    position: "absolute",
                    top: 9,
                    left: -24,
                    width: 78,
                    padding: "2px 0",
                    transform: "rotate(-42deg)",
                    background: "linear-gradient(180deg, #F59E0B 0%, #EA580C 100%)",
                    boxShadow: "0 2px 4px rgba(120,53,15,0.28)",
                    fontFamily: "var(--font-display)",
                    fontWeight: 900,
                    fontSize: 9,
                    letterSpacing: "0.04em",
                    color: "#FFFFFF",
                    textAlign: "center",
                    zIndex: 5,
                  }}
                >
                  BARU!
                </div>
              )}

              {/* Centered Dotted Title */}
              <div
                style={{
                  fontFamily: "var(--font-display)",
                  fontWeight: 900,
                  fontSize: 13,
                  lineHeight: "16px",
                  color: "#7C3E12",
                  textAlign: "center",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  maxWidth: "100%",
                }}
              >
                • {tile.title} •
              </div>

              {/* Layered 3D Mini-Scene Thumbnail */}
              {tile.preview}

              {/* Dual Glossy Cartoon Pill Footer Row */}
              <div style={{ display: "flex", gap: 6, width: "100%", minWidth: 0 }}>
                <div
                  style={{
                    position: "relative",
                    flex: 1,
                    minWidth: 0,
                    height: 29,
                    borderRadius: 999,
                    backgroundColor: "#113794",
                    border: "2px solid #0F1F4B",
                    paddingBottom: 3,
                    display: "flex",
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      position: "relative",
                      flex: 1,
                      borderRadius: 999,
                      background: "linear-gradient(180deg, #60A5FA 0%, #2B7BFF 100%)",
                      boxShadow: "inset 0 1.5px 0 rgba(255,255,255,0.62)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      padding: "0 4px",
                      overflow: "hidden",
                    }}
                  >
                    <CandyGlint top={2} left={6} width={9} height={3} />
                    <span
                      style={{
                        fontFamily: "var(--font-display)",
                        fontWeight: 900,
                        fontSize: 9.5,
                        color: "#FFFFFF",
                        letterSpacing: "0.02em",
                        whiteSpace: "nowrap",
                        textShadow: "0 1px 0 #0F1F4B",
                        position: "relative",
                      }}
                    >
                      {tile.tag}
                    </span>
                  </div>
                </div>

                <div
                  style={{
                    position: "relative",
                    flex: 1,
                    minWidth: 0,
                    height: 29,
                    borderRadius: 999,
                    backgroundColor: tile.isNew ? "#9F1239" : "#0F7A21",
                    border: "2px solid #0F1F4B",
                    paddingBottom: 3,
                    display: "flex",
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      position: "relative",
                      flex: 1,
                      borderRadius: 999,
                      background: tile.isNew
                        ? "linear-gradient(180deg, #FF8FA3 0%, #FF4D6D 100%)"
                        : "linear-gradient(180deg, #86F85E 0%, #22C55E 100%)",
                      boxShadow: "inset 0 1.5px 0 rgba(255,255,255,0.62)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      padding: "0 4px",
                      overflow: "hidden",
                    }}
                  >
                    <CandyGlint top={2} left={6} width={9} height={3} />
                    <span
                      style={{
                        fontFamily: "var(--font-display)",
                        fontWeight: 900,
                        fontSize: 10.5,
                        color: "#FFFFFF",
                        letterSpacing: "0.03em",
                        whiteSpace: "nowrap",
                        textShadow: "0 1px 0 #0F1F4B",
                        position: "relative",
                      }}
                    >
                      MAIN
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Chunky Wooden Shelf Stand */}
            <div style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "center", marginTop: -2, zIndex: 1 }}>
              <div
                style={{
                  width: "100%",
                  height: 8,
                  borderRadius: "6px 6px 2px 2px",
                  background: "linear-gradient(180deg, #F0A65B 0%, #D98236 100%)",
                  border: "1.5px solid #9E4F16",
                }}
              />
              <div
                style={{
                  width: "95%",
                  height: 11,
                  borderRadius: "0 0 6px 6px",
                  background: "linear-gradient(180deg, #C66D28 0%, #9E4F16 100%)",
                  boxShadow: "0 4px 8px rgba(120, 53, 15, 0.28)",
                }}
              />
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  width: "76%",
                  marginTop: -1,
                }}
              >
                <div
                  style={{
                    width: 14,
                    height: 6,
                    borderRadius: "0 0 6px 6px",
                    backgroundColor: "#7C3B10",
                  }}
                />
                <div
                  style={{
                    width: 14,
                    height: 6,
                    borderRadius: "0 0 6px 6px",
                    backgroundColor: "#7C3B10",
                  }}
                />
              </div>
            </div>
          </motion.button>
        ))}
      </div>

      {/* Cozy Wooden Bottom Dock Bar */}
      <div
        style={{
          position: "relative",
          zIndex: 20,
          height: 70,
          padding: "6px 14px 8px",
          background: "linear-gradient(180deg, #D98A46 0%, #B86524 100%)",
          borderTop: "4px solid #F2B478",
          boxShadow: "0 -4px 12px rgba(120, 53, 15, 0.22)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-around",
          gap: 8,
          flexShrink: 0,
        }}
      >
        <motion.button
          whileTap={{ scale: 0.9 }}
          onPointerDown={() => handleOpen("coloring", "Ayo mewarnai bareng Lulu!")}
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 2,
          }}
        >
          <img
            src="./assets/art/lulu-island-mewarnai.png"
            alt="Mewarnai"
            style={{ width: 34, height: 34, objectFit: "contain" }}
          />
          <span
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 900,
              fontSize: 11,
              color: "#FFFBEB",
              textShadow: "0 1.5px 0 #7C3B10",
            }}
          >
            Mewarnai
          </span>
        </motion.button>

        <div
          style={{
            flex: 1.15,
            padding: "5px 10px",
            borderRadius: 16,
            backgroundColor: "rgba(255, 251, 235, 0.28)",
            border: "2px solid #FDE68A",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 2,
          }}
        >
          <img
            src="./assets/art/koko-island-main.png"
            alt="Pilih Game"
            style={{ width: 34, height: 34, objectFit: "contain" }}
          />
          <span
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 900,
              fontSize: 11,
              color: "#FFFFFF",
              textShadow: "0 1.5px 0 #7C3B10",
            }}
          >
            Pilih Game
          </span>
        </div>

        <motion.button
          whileTap={{ scale: 0.9 }}
          onPointerDown={() => handleOpen("lesson-map", "Yuk buka peta level!")}
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 2,
          }}
        >
          <img
            src="./assets/art/momo-explorer-map.png"
            alt="Peta 15 Level"
            style={{ width: 34, height: 34, objectFit: "contain" }}
          />
          <span
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 900,
              fontSize: 11,
              color: "#FFFBEB",
              textShadow: "0 1.5px 0 #7C3B10",
            }}
          >
            Peta 15 Level
          </span>
        </motion.button>
      </div>
    </div>
  );
};
