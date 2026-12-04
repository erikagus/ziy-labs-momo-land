import React, { useState } from "react";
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
  yPercent: number;
  voice: string;
}

const LEVELS: LevelNode[] = [
  // World 1 · Pulau Pelangi (Lv 1-5)
  {
    level: 1,
    world: 1,
    game: "tap-object",
    gameTitle: "Tebak Gambar",
    gradient: "linear-gradient(180deg, #4ADE80 0%, #16A34A 100%)",
    lip: "#15803D",
    xPercent: 52,
    yPercent: 86,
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
    yPercent: 69,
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
    yPercent: 52,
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
    yPercent: 34,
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
    yPercent: 16,
    voice: "Level lima, Mewarnai!",
  },
  // World 2 · Angkasa Ajaib (Lv 6-10)
  {
    level: 6,
    world: 2,
    game: "space-pop",
    gameTitle: "Roket Angkasa",
    gradient: "linear-gradient(180deg, #C084FC 0%, #7C3AED 100%)",
    lip: "#4C1D95",
    xPercent: 56,
    yPercent: 86,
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
    yPercent: 69,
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
    yPercent: 51,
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
    yPercent: 34,
    voice: "Level sembilan, Berhitung Bintang!",
  },
  {
    level: 10,
    world: 2,
    game: "odd-one-out",
    gameTitle: "Kastil Juara",
    gradient: "linear-gradient(180deg, #FDE047 0%, #F59E0B 100%)",
    lip: "#B45309",
    xPercent: 66,
    yPercent: 16,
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
  const defaultFocus = Math.min(10, unlockedLevel);
  const [selectedLevel, setSelectedLevel] = useState<number>(defaultFocus);
  const [activeWorld, setActiveWorld] = useState<1 | 2>(defaultFocus > 5 ? 2 : 1);
  const showHint = useIdleHint(4500, true);

  const worldLevels = LEVELS.filter((l) => l.world === activeWorld);
  const activeNode =
    worldLevels.find((l) => l.level === selectedLevel) ?? worldLevels[0];

  const handleWorldSwitch = (world: 1 | 2) => {
    if (activeWorld === world) return;
    unlockAudio();
    playSquishPop();
    void impactLight();
    setActiveWorld(world);
    const firstInWorld = LEVELS.find((l) => l.world === world);
    if (firstInWorld) {
      setSelectedLevel(firstInWorld.level);
    }
    speakId(world === 1 ? "Dunia satu, Pulau Pelangi!" : "Dunia dua, Angkasa Ajaib!");
  };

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

  const isSpace = activeWorld === 2;

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        backgroundColor: isSpace ? "#4C1D95" : "#4ADE80",
        backgroundImage: isSpace
          ? 'url("./assets/art/bg-space-galaxy.png")'
          : 'url("./assets/art/bg-level-map.png")',
        backgroundSize: "cover",
        backgroundPosition: "center",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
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

      {/* Glossy 2-World Switcher Pill */}
      <div style={{ padding: "0 18px 6px", zIndex: 20 }}>
        <div
          style={{
            display: "flex",
            gap: 6,
            padding: 4,
            borderRadius: 999,
            backgroundColor: isSpace ? "rgba(30, 27, 75, 0.72)" : "rgba(255, 255, 255, 0.85)",
            border: "3px solid #FFFFFF",
            boxShadow: isSpace ? "0 4px 0 #2E1065" : "0 4px 0 rgba(21, 128, 61, 0.25)",
          }}
        >
          <motion.button
            whileTap={{ scale: 0.94 }}
            onPointerDown={() => handleWorldSwitch(1)}
            style={{
              flex: 1,
              padding: "7px 10px",
              borderRadius: 999,
              background:
                activeWorld === 1
                  ? "linear-gradient(180deg, #4ADE80 0%, #16A34A 100%)"
                  : "transparent",
              border: activeWorld === 1 ? "2px solid #FFFFFF" : "2px solid transparent",
              fontFamily: "var(--font-display)",
              fontWeight: 900,
              fontSize: 12,
              color: activeWorld === 1 ? "#FFFFFF" : isSpace ? "#E9D5FF" : "#15803D",
            }}
          >
            Pulau Pelangi (1–5)
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.94 }}
            onPointerDown={() => handleWorldSwitch(2)}
            style={{
              flex: 1,
              padding: "7px 10px",
              borderRadius: 999,
              background:
                activeWorld === 2
                  ? "linear-gradient(180deg, #C084FC 0%, #7C3AED 100%)"
                  : "transparent",
              border: activeWorld === 2 ? "2px solid #FFFFFF" : "2px solid transparent",
              fontFamily: "var(--font-display)",
              fontWeight: 900,
              fontSize: 12,
              color: activeWorld === 2 ? "#FFFFFF" : isSpace ? "#E9D5FF" : "#6D28D9",
            }}
          >
            Angkasa Ajaib (6–10)
          </motion.button>
        </div>
      </div>

      {/* Winding Path + 5 Stepping Stones per World */}
      <div style={{ position: "relative", flex: 1, width: "100%", zIndex: 10 }}>
        <svg
          viewBox="0 0 390 540"
          fill="none"
          preserveAspectRatio="none"
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            pointerEvents: "none",
          }}
        >
          <path
            d={
              isSpace
                ? "M257 86 C155 110 105 155 110 184 C115 230 282 232 280 275 C278 320 108 325 112 372 C116 418 218 424 218 464"
                : "M132 86 C235 112 276 150 272 184 C268 232 115 232 118 280 C120 330 282 325 280 372 C278 418 202 426 202 464"
            }
            stroke={isSpace ? "#E9D5FF" : "#FFFFFF"}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray="14 14"
            opacity="0.9"
          />
        </svg>

        {worldLevels.map((node) => {
          const isCompleted = completedLevels.includes(node.level);
          const isActive = node.level === activeNode.level;

          return (
            <div
              key={node.level}
              style={{
                position: "absolute",
                left: `${node.xPercent}%`,
                top: `${node.yPercent}%`,
                transform: "translate(-50%, -50%)",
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
                onPointerDown={() => {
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
          y={`${activeNode.yPercent}%`}
        />
      </div>

      {/* Bottom Floating Active Level Pill */}
      <div style={{ position: "relative", zIndex: 15, padding: "6px 18px 18px" }}>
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
