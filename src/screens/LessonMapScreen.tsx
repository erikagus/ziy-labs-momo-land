import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { GameTopBar } from "../components/GameTopBar";
import { GhostHandHint, useIdleHint } from "../components/GhostHandHint";
import { StarIcon } from "../components/Icons";
import { GlossBar } from "../components/JuiceEffects";
import { MiniGameId } from "../types";
import { playPeekaboo, playSquishPop, speakId, unlockAudio } from "../utils/audio";
import { impactLight, impactMedium } from "../utils/haptics";

interface LessonMapScreenProps {
  stars: number;
  unlockedLevel: number;
  completedLevels: number[];
  onStartLevel: (level: number, game: MiniGameId) => void;
  onBack: () => void;
  onOpenSettings: () => void;
}

interface LevelNode {
  level: number;
  world: 1 | 2;
  game: MiniGameId;
  gameTitle: string;
  gradient: string;
  lip: string;
  xPercent: number;
  yPx: number;
  voice: string;
}

const MAP_HEIGHT = 1240;

const LEVELS: LevelNode[] = [
  // World 1 · Pulau Pelangi (Lv 1 bottom -> Lv 5)
  {
    level: 1,
    world: 1,
    game: "tap-object",
    gameTitle: "Tebak Gambar",
    gradient: "linear-gradient(180deg, #4ADE80 0%, #16A34A 100%)",
    lip: "#15803D",
    xPercent: 52,
    yPx: 1135,
    voice: "Level satu, Tebak Gambar!",
  },
  {
    level: 2,
    world: 1,
    game: "odd-one-out",
    gameTitle: "Cari yang Beda",
    gradient: "linear-gradient(180deg, #2DD4BF 0%, #0D9488 100%)",
    lip: "#115E59",
    xPercent: 72,
    yPx: 1020,
    voice: "Level dua, Cari yang Beda!",
  },
  {
    level: 3,
    world: 1,
    game: "drag-habitat",
    gameTitle: "Rumah Hewan",
    gradient: "linear-gradient(180deg, #38BDF8 0%, #0284C7 100%)",
    lip: "#0369A1",
    xPercent: 30,
    yPx: 905,
    voice: "Level tiga, Rumah Hewan!",
  },
  {
    level: 4,
    world: 1,
    game: "count-fun",
    gameTitle: "Berhitung Ceria",
    gradient: "linear-gradient(180deg, #FB923C 0%, #EA580C 100%)",
    lip: "#9A3412",
    xPercent: 70,
    yPx: 790,
    voice: "Level empat, Berhitung Ceria!",
  },
  {
    level: 5,
    world: 1,
    game: "coloring",
    gameTitle: "Mewarnai",
    gradient: "linear-gradient(180deg, #F472B6 0%, #DB2777 100%)",
    lip: "#9D174D",
    xPercent: 34,
    yPx: 685,
    voice: "Level lima, Mewarnai!",
  },
  // World 2 · Angkasa Ajaib (Lv 6 -> Lv 10 top)
  {
    level: 6,
    world: 2,
    game: "space-pop",
    gameTitle: "Roket Angkasa",
    gradient: "linear-gradient(180deg, #C084FC 0%, #7C3AED 100%)",
    lip: "#4C1D95",
    xPercent: 58,
    yPx: 505,
    voice: "Level enam, Roket Angkasa!",
  },
  {
    level: 7,
    world: 2,
    game: "match-card",
    gameTitle: "Cocokkan Kartu",
    gradient: "linear-gradient(180deg, #FB923C 0%, #EA580C 100%)",
    lip: "#9A3412",
    xPercent: 28,
    yPx: 400,
    voice: "Level tujuh, Cocokkan Kartu!",
  },
  {
    level: 8,
    world: 2,
    game: "tap-object",
    gameTitle: "Tebak Gambar Super",
    gradient: "linear-gradient(180deg, #38BDF8 0%, #0284C7 100%)",
    lip: "#0369A1",
    xPercent: 72,
    yPx: 295,
    voice: "Level delapan, Tebak Gambar Super!",
  },
  {
    level: 9,
    world: 2,
    game: "count-fun",
    gameTitle: "Berhitung Bintang",
    gradient: "linear-gradient(180deg, #F472B6 0%, #DB2777 100%)",
    lip: "#9D174D",
    xPercent: 28,
    yPx: 195,
    voice: "Level sembilan, Berhitung Bintang!",
  },
  {
    level: 10,
    world: 2,
    game: "odd-one-out",
    gameTitle: "Kastil Juara",
    gradient: "linear-gradient(180deg, #FDE047 0%, #F59E0B 100%)",
    lip: "#B45309",
    xPercent: 64,
    yPx: 95,
    voice: "Level sepuluh, Kastil Juara!",
  },
];

export const LessonMapScreen: React.FC<LessonMapScreenProps> = ({
  stars,
  unlockedLevel,
  completedLevels,
  onStartLevel,
  onBack,
  onOpenSettings,
}) => {
  const defaultFocus = Math.min(10, Math.max(1, unlockedLevel));
  const [selectedLevel, setSelectedLevel] = useState<number>(defaultFocus);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const showHint = useIdleHint(4500, true);

  const activeNode = LEVELS.find((l) => l.level === selectedLevel) ?? LEVELS[0];
  const isSpace = activeNode.world === 2;

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const focusNode = LEVELS.find((l) => l.level === defaultFocus) ?? LEVELS[0];
    const targetTop = Math.max(0, focusNode.yPx - el.clientHeight * 0.52);
    el.scrollTo({ top: targetTop, behavior: "auto" });
  }, [defaultFocus]);

  const handleSelectPad = (node: LevelNode) => {
    unlockAudio();
    playSquishPop();
    void impactLight();
    setSelectedLevel(node.level);
    speakId(node.voice);
  };

  const handleLaunch = (node: LevelNode) => {
    unlockAudio();
    playPeekaboo();
    void impactMedium();
    speakId("Yey, ayo kita mulai!");
    onStartLevel(node.level, node.game);
  };

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        backgroundColor: "#4ADE80",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
    >
      {/* Sticky Top Header */}
      <div
        style={{
          position: "relative",
          zIndex: 25,
          background: isSpace
            ? "linear-gradient(180deg, rgba(46,16,101,0.92) 0%, rgba(46,16,101,0.65) 100%)"
            : "linear-gradient(180deg, rgba(56,189,248,0.92) 0%, rgba(56,189,248,0.65) 100%)",
        }}
      >
        <GameTopBar
          stars={stars}
          title="PETA LEVEL"
          titleColor={isSpace ? "#FFE14D" : "#FFFFFF"}
          titleShadow={isSpace ? "#4C1D95" : "#0369A1"}
          onBack={onBack}
          onOpenSettings={onOpenSettings}
        />
      </div>

      {/* Single Continuous Vertical Scrollable Map (Level 1 Bottom -> Level 10 Top) */}
      <div
        ref={scrollRef}
        style={{
          flex: 1,
          width: "100%",
          overflowY: "auto",
          overflowX: "hidden",
          WebkitOverflowScrolling: "touch",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "relative",
            width: "100%",
            height: MAP_HEIGHT,
            overflow: "hidden",
          }}
        >
          {/* Top Half: Dunia 2 · Angkasa Ajaib (Levels 6–10) */}
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              height: 640,
              backgroundColor: "#4C1D95",
              backgroundImage: 'url("./assets/art/bg-space-galaxy.png")',
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          />

          {/* Bottom Half: Dunia 1 · Pulau Pelangi (Levels 1–5) */}
          <div
            style={{
              position: "absolute",
              top: 600,
              left: 0,
              right: 0,
              height: 640,
              backgroundColor: "#4ADE80",
              backgroundImage: 'url("./assets/art/bg-level-map.png")',
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          />

          {/* Seamless Cloud & Sky Bridge between Worlds */}
          <div
            style={{
              position: "absolute",
              top: 545,
              left: 0,
              right: 0,
              height: 115,
              background:
                "linear-gradient(180deg, rgba(76,29,149,0) 0%, rgba(221,214,254,0.75) 38%, rgba(255,255,255,0.92) 52%, rgba(186,230,253,0.72) 72%, rgba(74,222,128,0) 100%)",
              pointerEvents: "none",
              zIndex: 5,
            }}
          />

          {/* World Chapter Markers */}
          <div
            style={{
              position: "absolute",
              top: 542,
              left: "50%",
              transform: "translateX(-50%)",
              zIndex: 12,
              padding: "5px 16px",
              borderRadius: 999,
              background: "linear-gradient(180deg, #C084FC 0%, #7C3AED 100%)",
              border: "2.5px solid #FFFFFF",
              boxShadow: "0 4px 0 #4C1D95",
              fontFamily: "var(--font-display)",
              fontWeight: 900,
              fontSize: 11,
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
              top: 622,
              left: "50%",
              transform: "translateX(-50%)",
              zIndex: 12,
              padding: "5px 16px",
              borderRadius: 999,
              background: "linear-gradient(180deg, #4ADE80 0%, #16A34A 100%)",
              border: "2.5px solid #FFFFFF",
              boxShadow: "0 4px 0 #15803D",
              fontFamily: "var(--font-display)",
              fontWeight: 900,
              fontSize: 11,
              color: "#FFFFFF",
              letterSpacing: "0.06em",
              whiteSpace: "nowrap",
              pointerEvents: "none",
            }}
          >
            PULAU PELANGI · LEVEL 1–5
          </div>

          {/* Continuous Winding Dashed SVG Path from Level 1 to Level 10 */}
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
              d="M203 1135 C270 1090 286 1055 280 1020 C272 965 112 955 117 905 C122 850 278 840 273 790 C268 740 128 730 132 685 C136 620 228 575 226 505 C224 455 108 445 110 400 C112 348 282 345 280 295 C278 245 108 240 110 195 C112 145 250 140 250 95"
              stroke="#FFFFFF"
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray="14 14"
              opacity="0.92"
            />
          </svg>

          {/* All 10 Glossy Level Stepping Stones */}
          {LEVELS.map((node) => {
            const isCompleted = completedLevels.includes(node.level);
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
                {(isCompleted || isActive) && (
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
                    <StarIcon size={15} color={isCompleted ? "#FACC15" : "#FEF08A"} strokeColor="#FFFFFF" />
                    <StarIcon size={19} color={isCompleted ? "#FACC15" : "#FEF08A"} strokeColor="#FFFFFF" />
                    <StarIcon size={15} color={isCompleted ? "#FACC15" : "#FEF08A"} strokeColor="#FFFFFF" />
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
                      left: node.xPercent > 52 ? -80 : 80,
                      top: -12,
                      width: 74,
                      height: 74,
                      objectFit: "contain",
                      pointerEvents: "none",
                      filter: "drop-shadow(0 6px 10px rgba(0,0,0,0.22))",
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
                    width: isActive ? 78 : 68,
                    height: isActive ? 64 : 58,
                    borderRadius: 999,
                    background: node.gradient,
                    border: isActive ? "4.5px solid #FDE047" : "4px solid #FFFFFF",
                    boxShadow: isActive
                      ? `0 7px 0 ${node.lip}, 0 0 0 4px #FFFFFF, 0 12px 24px rgba(0,0,0,0.24)`
                      : `0 6px 0 ${node.lip}, 0 8px 16px rgba(0,0,0,0.16)`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    overflow: "hidden",
                  }}
                >
                  <GlossBar insetX={12} top={4} height={9} opacity={0.45} />
                  <span
                    className="titan-clean"
                    style={{
                      fontSize: isActive ? 27 : 23,
                      color: "#FFFFFF",
                      textShadow: `0 2px 0 ${node.lip}`,
                      position: "relative",
                    }}
                  >
                    {node.level}
                  </span>
                </motion.button>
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

      {/* Bottom Floating Active Level Pill */}
      <div
        style={{
          position: "relative",
          zIndex: 25,
          padding: "8px 18px 16px",
          background: isSpace
            ? "linear-gradient(180deg, rgba(76,29,149,0) 0%, rgba(46,16,101,0.92) 45%)"
            : "linear-gradient(180deg, rgba(22,163,74,0) 0%, rgba(21,128,61,0.88) 45%)",
        }}
      >
        <motion.div
          key={activeNode.level}
          initial={{ y: 8, opacity: 0.8 }}
          animate={{ y: 0, opacity: 1 }}
          style={{
            width: "100%",
            padding: "10px 12px 10px 18px",
            borderRadius: 999,
            backgroundColor: "rgba(255, 255, 255, 0.96)",
            border: "4px solid #FDE047",
            boxShadow: isSpace ? "0 6px 0 #4C1D95" : "0 6px 0 #15803D, 0 12px 24px rgba(0,0,0,0.18)",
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
                color: isSpace ? "#7C3AED" : "#16A34A",
                letterSpacing: "0.06em",
              }}
            >
              {isSpace ? "DUNIA 2 · ANGKASA AJAIB" : "DUNIA 1 · PULAU PELANGI"}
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
              background: "linear-gradient(180deg, #4ADE80 0%, #16A34A 100%)",
              border: "3px solid #FFFFFF",
              boxShadow: "0 4px 0 #15803D",
              overflow: "hidden",
              flexShrink: 0,
            }}
          >
            <GlossBar insetX={10} top={3} height={7} opacity={0.45} />
            <span
              className="titan-clean"
              style={{
                fontSize: 17,
                color: "#FFFFFF",
                textShadow: "0 2px 0 #15803D",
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
