import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { GameTopBar } from "../components/GameTopBar";
import { GhostHandHint, useIdleHint } from "../components/GhostHandHint";
import { CrownIcon, GiftIcon, StarIcon } from "../components/Icons";
import { ConfettiBurst, GlossBar } from "../components/JuiceEffects";
import { MiniGameId } from "../types";
import {
  playBubblePop,
  playCharacterVoice,
  playPeekaboo,
  playPropSurprise,
  playSquishPop,
  playStarFly,
  playWhoosh,
  speakId,
  unlockAudio,
} from "../utils/audio";
import { getLevelStarDisplay } from "../utils/gameLogic";
import { impactLight, impactMedium } from "../utils/haptics";
import { STICKERS, TOTAL_LEVELS } from "../utils/stickers";

interface LessonMapScreenProps {
  stars: number;
  unlockedLevel: number;
  completedLevels: number[];
  unlockedStickersCount?: number;
  onStartLevel: (level: number, game: MiniGameId) => void;
  onOpenStickerBook?: () => void;
  onBack: () => void;
  onOpenSettings: () => void;
}

type WorldNum = 1 | 2 | 3;

interface LevelNode {
  level: number;
  world: WorldNum;
  game: MiniGameId;
  gameTitle: string;
  previewImg: string;
  gradient: string;
  lip: string;
  textOutline: string;
  xPercent: number;
  yPx: number;
  voice: string;
}

interface WorldToy {
  id: string;
  img: string;
  alt: string;
  xPercent: number;
  yPx: number;
  size: number;
  floatDur: number;
  rotateRange: number;
  onToyTap: () => void;
}

const MAP_HEIGHT = 2120;
const TOP_HEADER_HEIGHT = 132;

const WORLD_META: Record<WorldNum, { label: string; shortLabel: string; accent: string; lip: string }> = {
  1: { label: "DUNIA 1 · PULAU PELANGI", shortLabel: "Pelangi 1–5", accent: "#15803D", lip: "#14532D" },
  2: { label: "DUNIA 2 · ANGKASA AJAIB", shortLabel: "Angkasa 6–10", accent: "#6D28D9", lip: "#4C1D95" },
  3: { label: "DUNIA 3 · PULAU DINO", shortLabel: "Dino 11–15", accent: "#047857", lip: "#064E3B" },
};

const LEVELS: LevelNode[] = [
  // Dunia 1 · Pulau Pelangi (Lv 1 bawah -> Lv 5)
  {
    level: 1,
    world: 1,
    game: "tap-object",
    gameTitle: "Tebak Gambar",
    previewImg: "./assets/art/quiz-pesawat.png",
    gradient: "linear-gradient(180deg, #4ADE80 0%, #16A34A 100%)",
    lip: "#14532D",
    textOutline: "#14532D",
    xPercent: 52,
    yPx: 1970,
    voice: "Level satu, Tebak Gambar!",
  },
  {
    level: 2,
    world: 1,
    game: "odd-one-out",
    gameTitle: "Cari yang Beda",
    previewImg: "./assets/art/thumb-cari-beda.png",
    gradient: "linear-gradient(180deg, #2DD4BF 0%, #0D9488 100%)",
    lip: "#115E59",
    textOutline: "#134E4A",
    xPercent: 72,
    yPx: 1850,
    voice: "Level dua, Cari yang Beda!",
  },
  {
    level: 3,
    world: 1,
    game: "drag-habitat",
    gameTitle: "Rumah Hewan",
    previewImg: "./assets/art/animal-monyet.png",
    gradient: "linear-gradient(180deg, #38BDF8 0%, #0284C7 100%)",
    lip: "#0369A1",
    textOutline: "#0C4A6E",
    xPercent: 28,
    yPx: 1730,
    voice: "Level tiga, Rumah Hewan!",
  },
  {
    level: 4,
    world: 1,
    game: "count-fun",
    gameTitle: "Berhitung Ceria",
    previewImg: "./assets/art/thumb-berhitung.png",
    gradient: "linear-gradient(180deg, #FB923C 0%, #EA580C 100%)",
    lip: "#9A3412",
    textOutline: "#7C2D12",
    xPercent: 72,
    yPx: 1610,
    voice: "Level empat, Berhitung Ceria!",
  },
  {
    level: 5,
    world: 1,
    game: "coloring",
    gameTitle: "Mewarnai",
    previewImg: "./assets/art/lulu-island-mewarnai.png",
    gradient: "linear-gradient(180deg, #F472B6 0%, #DB2777 100%)",
    lip: "#9D174D",
    textOutline: "#831843",
    xPercent: 34,
    yPx: 1490,
    voice: "Level lima, Mewarnai!",
  },
  // Dunia 2 · Angkasa Ajaib (Lv 6 -> Lv 10)
  {
    level: 6,
    world: 2,
    game: "space-pop",
    gameTitle: "Roket Angkasa",
    previewImg: "./assets/art/roket-space-cutout.png",
    gradient: "linear-gradient(180deg, #C084FC 0%, #7C3AED 100%)",
    lip: "#4C1D95",
    textOutline: "#3B0764",
    xPercent: 58,
    yPx: 1280,
    voice: "Level enam, Roket Angkasa!",
  },
  {
    level: 7,
    world: 2,
    game: "match-card",
    gameTitle: "Cocokkan Kartu",
    previewImg: "./assets/art/momo-portrait-happy.png",
    gradient: "linear-gradient(180deg, #FB923C 0%, #EA580C 100%)",
    lip: "#9A3412",
    textOutline: "#7C2D12",
    xPercent: 28,
    yPx: 1165,
    voice: "Level tujuh, Cocokkan Kartu!",
  },
  {
    level: 8,
    world: 2,
    game: "tap-object",
    gameTitle: "Tebak Gambar Super",
    previewImg: "./assets/art/quiz-apel.png",
    gradient: "linear-gradient(180deg, #38BDF8 0%, #0284C7 100%)",
    lip: "#0369A1",
    textOutline: "#0C4A6E",
    xPercent: 72,
    yPx: 1050,
    voice: "Level delapan, Tebak Gambar Super!",
  },
  {
    level: 9,
    world: 2,
    game: "count-fun",
    gameTitle: "Berhitung Bintang",
    previewImg: "./assets/art/bintang-space-cutout.png",
    gradient: "linear-gradient(180deg, #F472B6 0%, #DB2777 100%)",
    lip: "#9D174D",
    textOutline: "#831843",
    xPercent: 28,
    yPx: 935,
    voice: "Level sembilan, Berhitung Bintang!",
  },
  {
    level: 10,
    world: 2,
    game: "odd-one-out",
    gameTitle: "Kastil Juara",
    previewImg: "./assets/dev-kit/hat-crown.png",
    gradient: "linear-gradient(180deg, #F59E0B 0%, #D97706 100%)",
    lip: "#92400E",
    textOutline: "#78350F",
    xPercent: 64,
    yPx: 825,
    voice: "Level sepuluh, Kastil Juara!",
  },
  // Dunia 3 · Pulau Dino (Lv 11 -> Lv 15 atas)
  {
    level: 11,
    world: 3,
    game: "color-pop",
    gameTitle: "Balon Warna",
    previewImg: "./assets/dev-kit/balloon-coral.png",
    gradient: "linear-gradient(180deg, #FB7185 0%, #E11D48 100%)",
    lip: "#9F1239",
    textOutline: "#881337",
    xPercent: 34,
    yPx: 560,
    voice: "Ayo main balon warna!",
  },
  {
    level: 12,
    world: 3,
    game: "shadow-match",
    gameTitle: "Tebak Bayangan",
    previewImg: "./assets/art/animal-penguin.png",
    gradient: "linear-gradient(180deg, #818CF8 0%, #4F46E5 100%)",
    lip: "#312E81",
    textOutline: "#1E1B4B",
    xPercent: 72,
    yPx: 450,
    voice: "Ayo tebak bayangan!",
  },
  {
    level: 13,
    world: 3,
    game: "pattern-train",
    gameTitle: "Kereta Pola",
    previewImg: "./assets/art/quiz-kereta.png",
    gradient: "linear-gradient(180deg, #FBBF24 0%, #D97706 100%)",
    lip: "#92400E",
    textOutline: "#78350F",
    xPercent: 28,
    yPx: 340,
    voice: "Ayo lengkapi kereta pola!",
  },
  {
    level: 14,
    world: 3,
    game: "piano-rainbow",
    gameTitle: "Piano Pelangi",
    previewImg: "./assets/art/quiz-pelangi.png",
    gradient: "linear-gradient(180deg, #34D399 0%, #059669 100%)",
    lip: "#064E3B",
    textOutline: "#064E3B",
    xPercent: 72,
    yPx: 230,
    voice: "Ayo main piano pelangi!",
  },
  {
    level: 15,
    world: 3,
    game: "shadow-match",
    gameTitle: "Juara Pulau Dino",
    previewImg: "./assets/art/animal-dino.png",
    gradient: "linear-gradient(180deg, #FDE047 0%, #EA580C 100%)",
    lip: "#9A3412",
    textOutline: "#7C2D12",
    xPercent: 50,
    yPx: 115,
    voice: "Hore! Tantangan terakhir di Pulau Dino!",
  },
];

export const LessonMapScreen: React.FC<LessonMapScreenProps> = ({
  stars,
  unlockedLevel,
  completedLevels,
  unlockedStickersCount = 0,
  onStartLevel,
  onOpenStickerBook,
  onBack,
  onOpenSettings,
}) => {
  const defaultFocus = Math.min(TOTAL_LEVELS, Math.max(1, unlockedLevel));
  const [selectedLevel, setSelectedLevel] = useState<number>(defaultFocus);
  const [activeViewWorld, setActiveViewWorld] = useState<WorldNum>(
    defaultFocus > 10 ? 3 : defaultFocus > 5 ? 2 : 1
  );
  const [toyBurstKey, setToyBurstKey] = useState(0);
  const [bouncedToyId, setBouncedToyId] = useState<string | null>(null);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef({ active: false, startY: 0, startScrollTop: 0, moved: false });
  const showHint = useIdleHint(4500, true);

  const activeNode = LEVELS.find((l) => l.level === selectedLevel) ?? LEVELS[0];
  const activeWorldMeta = WORLD_META[activeNode.world];

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const focusNode = LEVELS.find((l) => l.level === defaultFocus) ?? LEVELS[0];
    const targetTop = Math.max(0, focusNode.yPx + TOP_HEADER_HEIGHT - el.clientHeight * 0.52);
    el.scrollTo({ top: targetTop, behavior: "auto" });
    setActiveViewWorld(focusNode.world);
  }, [defaultFocus]);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const centerMapY = el.scrollTop + el.clientHeight * 0.45 - TOP_HEADER_HEIGHT;
    if (centerMapY < 680) {
      setActiveViewWorld(3);
    } else if (centerMapY < 1370) {
      setActiveViewWorld(2);
    } else {
      setActiveViewWorld(1);
    }
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = scrollRef.current;
    if (!el || e.button !== 0) return;
    dragStateRef.current = {
      active: true,
      startY: e.clientY,
      startScrollTop: el.scrollTop,
      moved: false,
    };
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = scrollRef.current;
    const st = dragStateRef.current;
    if (!el || !st.active) return;
    const dy = e.clientY - st.startY;
    if (Math.abs(dy) > 5) {
      st.moved = true;
    }
    if (st.moved) {
      el.scrollTop = st.startScrollTop - dy;
    }
  };

  const endMouseDrag = () => {
    dragStateRef.current.active = false;
  };

  const scrollToWorld = (targetWorld: WorldNum) => {
    const el = scrollRef.current;
    if (!el) return;
    unlockAudio();
    playWhoosh();
    void impactLight();

    const anchorY = targetWorld === 3 ? 0 : targetWorld === 2 ? 730 : MAP_HEIGHT;
    const targetTop =
      targetWorld === 3
        ? 0
        : targetWorld === 1
          ? Math.max(0, MAP_HEIGHT + TOP_HEADER_HEIGHT - el.clientHeight)
          : Math.max(0, anchorY + TOP_HEADER_HEIGHT - el.clientHeight * 0.14);

    el.scrollTo({ top: targetTop, behavior: "smooth" });
    setActiveViewWorld(targetWorld);
    speakId(
      targetWorld === 1
        ? "Dunia satu, Pulau Pelangi!"
        : targetWorld === 2
          ? "Dunia dua, Angkasa Ajaib!"
          : "Dunia tiga, Pulau Dino!"
    );
  };

  const handleSelectPad = (node: LevelNode) => {
    if (dragStateRef.current.moved) {
      dragStateRef.current.moved = false;
      return;
    }
    unlockAudio();
    playSquishPop();
    void impactLight();
    setSelectedLevel(node.level);
    speakId(node.voice);
  };

  const handleLaunch = (node: LevelNode) => {
    if (dragStateRef.current.moved) {
      dragStateRef.current.moved = false;
      return;
    }
    unlockAudio();
    playPeekaboo();
    void impactMedium();
    speakId("Yey, ayo kita mulai!");
    onStartLevel(node.level, node.game);
  };

  const triggerToy = (id: string, fn: () => void) => {
    if (dragStateRef.current.moved) {
      dragStateRef.current.moved = false;
      return;
    }
    unlockAudio();
    void impactLight();
    fn();
    setBouncedToyId(id);
    setToyBurstKey((k) => k + 1);
    window.setTimeout(() => setBouncedToyId(null), 500);
  };

  const WORLD_TOYS: WorldToy[] = [
    // Dunia 3 · Pulau Dino toys
    {
      id: "dino-hat",
      img: "./assets/dev-kit/hat-dino.png",
      alt: "Topi Dino",
      xPercent: 18,
      yPx: 145,
      size: 62,
      floatDur: 2.3,
      rotateRange: 8,
      onToyTap: () => triggerToy("dino-hat", () => playPropSurprise("basket")),
    },
    {
      id: "dino-koko",
      img: "./assets/koko-dino.png",
      alt: "Koko Dino",
      xPercent: 80,
      yPx: 365,
      size: 74,
      floatDur: 2.1,
      rotateRange: 6,
      onToyTap: () => triggerToy("dino-koko", () => playCharacterVoice("koko")),
    },
    {
      id: "dino-balloon",
      img: "./assets/dev-kit/balloon-yellow.png",
      alt: "Balon Kuning",
      xPercent: 18,
      yPx: 545,
      size: 56,
      floatDur: 2.0,
      rotateRange: 7,
      onToyTap: () => triggerToy("dino-balloon", () => playBubblePop(4)),
    },
    // Dunia 2 · Angkasa Ajaib toys
    {
      id: "space-rocket",
      img: "./assets/art/roket-space-cutout.png",
      alt: "Roket Angkasa",
      xPercent: 22,
      yPx: 840,
      size: 74,
      floatDur: 2.4,
      rotateRange: 8,
      onToyTap: () => triggerToy("space-rocket", playWhoosh),
    },
    {
      id: "space-piko",
      img: "./assets/art/piko-island-tebak.png",
      alt: "Piko",
      xPercent: 78,
      yPx: 1155,
      size: 70,
      floatDur: 2.1,
      rotateRange: 6,
      onToyTap: () => triggerToy("space-piko", () => playCharacterVoice("piko")),
    },
    {
      id: "space-star",
      img: "./assets/art/bintang-space-cutout.png",
      alt: "Bintang Emas",
      xPercent: 18,
      yPx: 1275,
      size: 56,
      floatDur: 1.9,
      rotateRange: 10,
      onToyTap: () => triggerToy("space-star", playStarFly),
    },
    // Dunia 1 · Pulau Pelangi toys
    {
      id: "pelangi-balloon",
      img: "./assets/dev-kit/balloon-coral.png",
      alt: "Balon",
      xPercent: 78,
      yPx: 1475,
      size: 62,
      floatDur: 2.2,
      rotateRange: 7,
      onToyTap: () => triggerToy("pelangi-balloon", () => playBubblePop(2)),
    },
    {
      id: "pelangi-koko",
      img: "./assets/art/koko-island-main.png",
      alt: "Koko",
      xPercent: 20,
      yPx: 1845,
      size: 72,
      floatDur: 2.0,
      rotateRange: 6,
      onToyTap: () => triggerToy("pelangi-koko", () => playCharacterVoice("koko")),
    },
    {
      id: "pelangi-gift",
      img: "./assets/dev-kit/prop-giftbox.png",
      alt: "Kotak Kado",
      xPercent: 80,
      yPx: 1975,
      size: 62,
      floatDur: 2.5,
      rotateRange: 5,
      onToyTap: () => triggerToy("pelangi-gift", () => playPropSurprise("giftbox")),
    },
  ];

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        backgroundColor: "#A3E635",
        overflow: "hidden",
      }}
    >
      {/* Full-Bleed Scrollable Map Canvas */}
      <div
        ref={scrollRef}
        className="hide-scrollbar"
        onScroll={handleScroll}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={endMouseDrag}
        onMouseLeave={endMouseDrag}
        style={{
          position: "absolute",
          inset: 0,
          overflowY: "auto",
          overflowX: "hidden",
          WebkitOverflowScrolling: "touch",
          cursor: "grab",
        }}
      >
        {/* Celebratory Top Sticker Book Header (Dunia 3 Unlocked!) */}
        <div
          style={{
            position: "relative",
            width: "100%",
            height: TOP_HEADER_HEIGHT,
            background: "linear-gradient(180deg, #38BDF8 0%, #7DD3FC 48%, #BEF264 100%)",
            paddingTop: 72,
            paddingLeft: 16,
            paddingRight: 16,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              width: "100%",
              maxWidth: 348,
              borderRadius: 999,
              backgroundColor: "rgba(255,255,255,0.95)",
              border: "3px solid #FDE047",
              boxShadow: "0 6px 18px rgba(15, 23, 42, 0.28)",
              padding: "6px 10px 6px 14px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 8,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <CrownIcon size={16} color="#D97706" />
              <span
                style={{
                  fontFamily: "var(--font-display)",
                  fontWeight: 900,
                  fontSize: 12,
                  color: "#065F46",
                }}
              >
                15 Level Terbuka!
              </span>
            </div>

            {onOpenStickerBook && (
              <motion.button
                whileTap={{ scale: 0.94 }}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  unlockAudio();
                  playSquishPop();
                  void impactLight();
                  onOpenStickerBook();
                }}
                style={{
                  padding: "5px 12px",
                  borderRadius: 999,
                  background: "linear-gradient(180deg, #FB7185 0%, #E11D48 100%)",
                  border: "2px solid #FFFFFF",
                  boxShadow: "0 3px 0 #9F1239",
                  display: "flex",
                  alignItems: "center",
                  gap: 5,
                }}
              >
                <GiftIcon size={13} color="#FFFFFF" />
                <span
                  style={{
                    fontFamily: "var(--font-display)",
                    fontWeight: 900,
                    fontSize: 11,
                    color: "#FFFFFF",
                  }}
                >
                  Stiker ({unlockedStickersCount}/{STICKERS.length})
                </span>
              </motion.button>
            )}
          </div>
        </div>

        <div
          style={{
            position: "relative",
            width: "100%",
            height: MAP_HEIGHT,
            overflow: "hidden",
          }}
        >
          {/* Top Third: Dunia 3 · Pulau Dino */}
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              height: 720,
              backgroundColor: "#A3E635",
              backgroundImage: 'url("./assets/art/bg-dino-island.png")',
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          />

          {/* Soft Sky-to-Dino Top Mist Blend */}
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              height: 44,
              background: "linear-gradient(180deg, #BEF264 0%, rgba(190,242,100,0) 100%)",
              pointerEvents: "none",
              zIndex: 5,
            }}
          />

          {/* Middle Third: Dunia 2 · Angkasa Ajaib */}
          <div
            style={{
              position: "absolute",
              top: 690,
              left: 0,
              right: 0,
              height: 720,
              backgroundColor: "#4C1D95",
              backgroundImage: 'url("./assets/art/bg-space-galaxy.png")',
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          />

          {/* Bottom Third: Dunia 1 · Pulau Pelangi */}
          <div
            style={{
              position: "absolute",
              top: 1380,
              left: 0,
              right: 0,
              height: 740,
              backgroundColor: "#4ADE80",
              backgroundImage: 'url("./assets/art/bg-level-map.png")',
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          />

          {/* Cloud Mist Bridge: Dunia 3 <-> Dunia 2 */}
          <div
            style={{
              position: "absolute",
              top: 635,
              left: 0,
              right: 0,
              height: 120,
              background:
                "linear-gradient(180deg, rgba(16,185,129,0) 0%, rgba(254,243,199,0.85) 38%, rgba(255,255,255,0.95) 52%, rgba(221,214,254,0.82) 72%, rgba(76,29,149,0) 100%)",
              pointerEvents: "none",
              zIndex: 5,
            }}
          />

          {/* Cloud Mist Bridge: Dunia 2 <-> Dunia 1 */}
          <div
            style={{
              position: "absolute",
              top: 1325,
              left: 0,
              right: 0,
              height: 120,
              background:
                "linear-gradient(180deg, rgba(76,29,149,0) 0%, rgba(221,214,254,0.82) 38%, rgba(255,255,255,0.95) 52%, rgba(186,230,253,0.78) 72%, rgba(74,222,128,0) 100%)",
              pointerEvents: "none",
              zIndex: 5,
            }}
          />

          {/* Chapter Pills */}
          <div
            style={{
              position: "absolute",
              top: 626,
              left: "50%",
              transform: "translateX(-50%)",
              zIndex: 12,
              padding: "6px 18px",
              borderRadius: 999,
              background: "linear-gradient(180deg, #F59E0B 0%, #B45309 100%)",
              border: "3px solid #FFFFFF",
              boxShadow: "0 4px 0 #78350F",
              fontFamily: "var(--font-display)",
              fontWeight: 900,
              fontSize: 12,
              color: "#FFFFFF",
              letterSpacing: "0.06em",
              whiteSpace: "nowrap",
              pointerEvents: "none",
            }}
          >
            PULAU DINO · LEVEL 11–15
          </div>

          <div
            style={{
              position: "absolute",
              top: 1316,
              left: "50%",
              transform: "translateX(-50%)",
              zIndex: 12,
              padding: "6px 18px",
              borderRadius: 999,
              background: "linear-gradient(180deg, #A855F7 0%, #6D28D9 100%)",
              border: "3px solid #FFFFFF",
              boxShadow: "0 4px 0 #3B0764",
              fontFamily: "var(--font-display)",
              fontWeight: 900,
              fontSize: 12,
              color: "#FFFFFF",
              letterSpacing: "0.06em",
              whiteSpace: "nowrap",
              pointerEvents: "none",
            }}
          >
            ANGKASA AJAIB · LEVEL 6–10
          </div>

          <div
            style={{
              position: "absolute",
              top: 1398,
              left: "50%",
              transform: "translateX(-50%)",
              zIndex: 12,
              padding: "6px 18px",
              borderRadius: 999,
              background: "linear-gradient(180deg, #22C55E 0%, #15803D 100%)",
              border: "3px solid #FFFFFF",
              boxShadow: "0 4px 0 #14532D",
              fontFamily: "var(--font-display)",
              fontWeight: 900,
              fontSize: 12,
              color: "#FFFFFF",
              letterSpacing: "0.06em",
              whiteSpace: "nowrap",
              pointerEvents: "none",
            }}
          >
            PULAU PELANGI · LEVEL 1–5
          </div>

          {/* Continuous Winding Dashed SVG Path from Level 1 to Level 15 */}
          <svg
            viewBox={`0 0 390 ${MAP_HEIGHT}`}
            fill="none"
            preserveAspectRatio="none"
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              pointerEvents: "none",
              zIndex: 8,
            }}
          >
            <path
              d="M203 1970 C275 1922 288 1885 281 1850 C270 1792 104 1785 109 1730 C116 1672 286 1665 281 1610 C274 1555 128 1542 133 1490 C138 1412 228 1358 226 1280 C224 1224 106 1215 109 1165 C114 1108 286 1102 281 1050 C274 995 106 985 109 935 C114 880 250 870 250 825 C250 740 130 660 133 560 C136 500 286 500 281 450 C276 395 106 395 109 340 C114 285 286 285 281 230 C276 175 195 165 195 115"
              stroke="#FFFFFF"
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray="14 14"
              opacity="0.92"
            />
          </svg>

          {/* Interactive Tappable Living World Props */}
          {WORLD_TOYS.map((toy) => {
            const isBouncing = bouncedToyId === toy.id;
            return (
              <div
                key={toy.id}
                style={{
                  position: "absolute",
                  left: `${toy.xPercent}%`,
                  top: toy.yPx,
                  transform: "translate(-50%, -50%)",
                  width: toy.size,
                  height: toy.size,
                  zIndex: 11,
                }}
              >
                <motion.button
                  whileTap={{ scale: 0.8 }}
                  animate={
                    isBouncing
                      ? { scale: [1, 1.35, 1], rotate: [0, -14, 14, 0] }
                      : {
                          y: [0, -7, 0],
                          rotate: [-toy.rotateRange, toy.rotateRange, -toy.rotateRange],
                        }
                  }
                  transition={
                    isBouncing
                      ? { duration: 0.45 }
                      : { duration: toy.floatDur, repeat: Infinity, ease: "easeInOut" }
                  }
                  aria-label={toy.alt}
                  onClick={toy.onToyTap}
                  style={{ width: "100%", height: "100%" }}
                >
                  <img
                    src={toy.img}
                    alt={toy.alt}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "contain",
                      filter: "drop-shadow(0 8px 14px rgba(18, 21, 31, 0.28))",
                      pointerEvents: "none",
                    }}
                  />
                </motion.button>
              </div>
            );
          })}

          {/* 15 Level Stones with Mini 3D Game Badges */}
          {LEVELS.map((node) => {
            const isEarned = getLevelStarDisplay(node.level, completedLevels) === "earned";
            const isActive = node.level === activeNode.level;

            return (
              <div
                key={node.level}
                style={{
                  position: "absolute",
                  left: `${node.xPercent}%`,
                  top: node.yPx,
                  transform: "translate(-50%, -50%)",
                  zIndex: 14,
                }}
              >
                {/* BUG FIX: 3 golden stars render ONLY when this level is completed */}
                {isEarned && (
                  <div
                    style={{
                      position: "absolute",
                      top: -22,
                      left: "50%",
                      transform: "translateX(-50%)",
                      display: "flex",
                      alignItems: "flex-end",
                      gap: 3,
                      pointerEvents: "none",
                    }}
                  >
                    <StarIcon size={15} color="#FACC15" strokeColor="#1E1B4B" />
                    <StarIcon size={19} color="#FACC15" strokeColor="#1E1B4B" />
                    <StarIcon size={15} color="#FACC15" strokeColor="#1E1B4B" />
                  </div>
                )}

                {isActive && (
                  <motion.img
                    src="./assets/art/momo-explorer-map.png"
                    alt="Momo Explorer"
                    initial={{ scale: 0.6, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1, y: [0, -7, 0] }}
                    transition={{
                      scale: { type: "spring", stiffness: 320, damping: 16 },
                      y: { duration: 1.6, repeat: Infinity, ease: "easeInOut" },
                    }}
                    style={{
                      position: "absolute",
                      left: node.xPercent > 52 ? -80 : 84,
                      top: -12,
                      width: 74,
                      height: 74,
                      objectFit: "contain",
                      pointerEvents: "none",
                      filter: "drop-shadow(0 6px 10px rgba(0,0,0,0.28))",
                    }}
                  />
                )}

                <motion.button
                  whileTap={{ scale: 0.88, y: 4 }}
                  animate={isActive ? { scale: [1, 1.07, 1] } : undefined}
                  transition={{ duration: 1.8, repeat: Infinity }}
                  aria-label={`Level ${node.level}`}
                  onClick={() => {
                    if (isActive) {
                      handleLaunch(node);
                    } else {
                      handleSelectPad(node);
                    }
                  }}
                  style={{
                    position: "relative",
                    width: isActive ? 82 : 70,
                    height: isActive ? 66 : 58,
                    borderRadius: 999,
                    background: node.gradient,
                    border: isActive ? "4.5px solid #FFE14D" : "4px solid #FFFFFF",
                    boxShadow: isActive
                      ? `0 7px 0 ${node.lip}, 0 0 0 4px #FFFFFF, 0 12px 24px rgba(0,0,0,0.28)`
                      : `0 6px 0 ${node.lip}, 0 8px 16px rgba(0,0,0,0.2)`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    overflow: "hidden",
                  }}
                >
                  <GlossBar insetX={12} top={4} height={9} opacity={0.42} />
                  <span
                    className="titan-clean"
                    style={{
                      fontSize: isActive ? 28 : 23,
                      color: "#FFFFFF",
                      textShadow: `1.5px 0 0 ${node.textOutline}, -1.5px 0 0 ${node.textOutline}, 0 1.5px 0 ${node.textOutline}, 0 -1.5px 0 ${node.textOutline}, 0 3px 0 ${node.textOutline}`,
                      position: "relative",
                    }}
                  >
                    {node.level}
                  </span>
                </motion.button>

                {/* Mini 3D Game Icon Badge */}
                <div
                  style={{
                    position: "absolute",
                    bottom: -6,
                    right: node.xPercent > 52 ? "auto" : -10,
                    left: node.xPercent > 52 ? -10 : "auto",
                    width: 32,
                    height: 32,
                    borderRadius: 999,
                    backgroundColor: "#FFFFFF",
                    border: "2.5px solid #FFFFFF",
                    boxShadow: "0 3px 8px rgba(18, 21, 31, 0.25)",
                    padding: 2,
                    overflow: "hidden",
                    pointerEvents: "none",
                  }}
                >
                  <img
                    src={node.previewImg}
                    alt={node.gameTitle}
                    style={{ width: "100%", height: "100%", borderRadius: 999, objectFit: "cover" }}
                  />
                </div>
              </div>
            );
          })}

          <GhostHandHint
            visible={showHint}
            x={`${activeNode.xPercent + 4}%`}
            y={activeNode.yPx}
          />
        </div>
      </div>

      {/* Confetti Burst When Tapping Map Toys */}
      <ConfettiBurst triggerKey={toyBurstKey} count={16} originY="50%" />

      {/* Floating Transparent Top HUD */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 30,
          background: "linear-gradient(180deg, rgba(18,21,31,0.42) 0%, rgba(18,21,31,0) 100%)",
          pointerEvents: "none",
        }}
      >
        <div style={{ pointerEvents: "auto" }}>
          <GameTopBar
            stars={stars}
            title="PETA LEVEL"
            titleColor="#FFFFFF"
            titleShadow="#1E1B4B"
            onBack={onBack}
            onOpenSettings={onOpenSettings}
          />
        </div>
      </div>

      {/* Floating 3-World Quick-Jump Pill Bar + Active Level Bottom Card */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 30,
          padding: "8px 14px 14px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 8,
          background: "linear-gradient(180deg, rgba(18,21,31,0) 0%, rgba(18,21,31,0.42) 100%)",
          pointerEvents: "none",
        }}
      >
        {/* 3-World Quick-Jump Pill Bar */}
        <div
          style={{
            pointerEvents: "auto",
            display: "flex",
            alignItems: "center",
            gap: 6,
            padding: 4,
            borderRadius: 999,
            backgroundColor: "rgba(30, 27, 75, 0.88)",
            border: "2.5px solid rgba(255,255,255,0.65)",
            boxShadow: "0 4px 12px rgba(0,0,0,0.28)",
          }}
        >
          {([1, 2, 3] as WorldNum[]).map((w) => {
            const isViewing = activeViewWorld === w;
            return (
              <motion.button
                key={w}
                whileTap={{ scale: 0.92 }}
                onPointerDown={() => scrollToWorld(w)}
                style={{
                  padding: "5px 11px",
                  borderRadius: 999,
                  backgroundColor: isViewing ? "#FFE14D" : "transparent",
                  fontFamily: "var(--font-display)",
                  fontWeight: 900,
                  fontSize: 11,
                  color: isViewing ? "#1E1B4B" : "#FFFFFF",
                  whiteSpace: "nowrap",
                }}
              >
                {WORLD_META[w].shortLabel}
              </motion.button>
            );
          })}
        </div>

        {/* Bottom Floating Active Level Card */}
        <motion.div
          key={activeNode.level}
          initial={{ y: 8, opacity: 0.8 }}
          animate={{ y: 0, opacity: 1 }}
          style={{
            pointerEvents: "auto",
            width: "100%",
            padding: "10px 12px 10px 18px",
            borderRadius: 999,
            backgroundColor: "rgba(255, 255, 255, 0.97)",
            border: "4px solid #FDE047",
            boxShadow: `0 6px 0 ${activeWorldMeta.lip}, 0 12px 24px rgba(0,0,0,0.24)`,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 10,
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 1 }}>
            <span
              style={{
                fontFamily: "var(--font-display)",
                fontWeight: 900,
                fontSize: 11,
                color: activeWorldMeta.accent,
                letterSpacing: "0.06em",
              }}
            >
              {activeWorldMeta.label}
            </span>
            <span
              style={{
                fontFamily: "var(--font-display)",
                fontWeight: 900,
                fontSize: 15,
                color: "#1E293B",
              }}
            >
              Level {activeNode.level} · {activeNode.gameTitle}
            </span>
          </div>

          <motion.button
            whileTap={{ scale: 0.9, y: 3 }}
            onPointerDown={() => handleLaunch(activeNode)}
            style={{
              position: "relative",
              padding: "10px 22px",
              borderRadius: 999,
              background: "linear-gradient(180deg, #22C55E 0%, #15803D 100%)",
              border: "3px solid #FFFFFF",
              boxShadow: "0 4px 0 #14532D",
              overflow: "hidden",
              flexShrink: 0,
            }}
          >
            <GlossBar insetX={10} top={3} height={7} opacity={0.4} />
            <span
              className="titan-clean"
              style={{
                fontSize: 17,
                color: "#FFFFFF",
                textShadow:
                  "1.5px 0 0 #14532D, -1.5px 0 0 #14532D, 0 1.5px 0 #14532D, 0 -1.5px 0 #14532D, 0 2.5px 0 #14532D",
                position: "relative",
              }}
            >
              MAIN
            </span>
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
};
