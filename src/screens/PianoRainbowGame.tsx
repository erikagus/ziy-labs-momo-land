import React, { useState } from "react";
import { motion } from "framer-motion";
import { GameTopBar } from "../components/GameTopBar";
import { StarIcon } from "../components/Icons";
import { ConfettiBurst, FloatingStarPop, GlossBar } from "../components/JuiceEffects";
import {
  playBoing,
  playMelodyReward,
  playRainbowNote,
  playSquishPop,
  speakRandomPraise,
  unlockAudio,
} from "../utils/audio";
import { RAINBOW_NOTES, RAINBOW_SONGS, advanceSongStep } from "../utils/gameLogic";
import { impactLight, notifySuccess } from "../utils/haptics";

interface PianoRainbowGameProps {
  stars: number;
  onAddStars: (delta: number) => void;
  onBack: () => void;
  onOpenSettings: () => void;
  onComplete: () => void;
}

const BAND_MASCOTS = [
  { id: "koko", src: "./assets/art/koko-island-main.png", alt: "Koko" },
  { id: "momo", src: "./assets/art/momo-celebrate-win.png", alt: "Momo" },
  { id: "lulu", src: "./assets/art/lulu-island-mewarnai.png", alt: "Lulu" },
  { id: "piko", src: "./assets/art/piko-island-tebak.png", alt: "Piko" },
];

export const PianoRainbowGame: React.FC<PianoRainbowGameProps> = ({
  stars,
  onAddStars,
  onBack,
  onOpenSettings,
  onComplete,
}) => {
  const [mode, setMode] = useState<"guided" | "free">("guided");
  const [songIdx, setSongIdx] = useState(0);
  const [stepIdx, setStepIdx] = useState(0);
  const [songBusy, setSongBusy] = useState(false);
  const [activeKey, setActiveKey] = useState<number | null>(null);
  const [burstKey, setBurstKey] = useState(0);
  const [starPopKey, setStarPopKey] = useState(0);
  const [mascotBounceKey, setMascotBounceKey] = useState(0);

  const currentSong = RAINBOW_SONGS[songIdx];
  const targetNote = currentSong.notes[stepIdx];

  const handleKeyTap = (noteIndex: number) => {
    unlockAudio();
    playRainbowNote(noteIndex);
    void impactLight();
    setActiveKey(noteIndex);
    setMascotBounceKey((k) => k + 1);
    window.setTimeout(() => {
      setActiveKey((prev) => (prev === noteIndex ? null : prev));
    }, 220);

    if (mode !== "guided" || songBusy) return;

    const result = advanceSongStep(songIdx, stepIdx, noteIndex);
    if (!result.matched) {
      playBoing();
      return;
    }

    if (result.songCompleted) {
      setSongBusy(true);
      setBurstKey((k) => k + 1);
      setStarPopKey((k) => k + 1);
      onAddStars(2);
      playMelodyReward();
      void notifySuccess();
      speakRandomPraise();

      window.setTimeout(() => {
        if (result.allCompleted) {
          onComplete();
        } else {
          setSongIdx(result.nextSongIndex);
          setStepIdx(result.nextStepIndex);
          setSongBusy(false);
        }
      }, 1250);
    } else {
      setStepIdx(result.nextStepIndex);
    }
  };

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        backgroundColor: "#4C1D95",
        backgroundImage:
          'linear-gradient(180deg, rgba(49,46,129,0.35) 0%, rgba(109,40,217,0.22) 50%, rgba(219,39,119,0.38) 100%), url("./assets/art/bg-quiz-purple.png")',
        backgroundSize: "cover",
        backgroundPosition: "center",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
    >
      <ConfettiBurst triggerKey={burstKey} count={26} originY="40%" />
      <FloatingStarPop burstKey={starPopKey} text="+2" />

      <GameTopBar
        stars={stars}
        title="PIANO PELANGI"
        titleColor="#FFE14D"
        titleShadow="#312E81"
        onBack={onBack}
        onOpenSettings={onOpenSettings}
      />

      {/* Mode Toggle Pills */}
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          gap: 10,
          padding: "2px 20px 8px",
          zIndex: 10,
        }}
      >
        {(["guided", "free"] as const).map((m) => {
          const isActive = mode === m;
          return (
            <motion.button
              key={m}
              whileTap={{ scale: 0.93 }}
              onPointerDown={() => {
                unlockAudio();
                playSquishPop();
                void impactLight();
                setMode(m);
              }}
              style={{
                padding: "7px 16px",
                borderRadius: 999,
                background: isActive
                  ? "linear-gradient(180deg, #FDE047 0%, #F59E0B 100%)"
                  : "rgba(255,255,255,0.2)",
                border: isActive ? "3px solid #FFFFFF" : "2.5px solid rgba(255,255,255,0.5)",
                boxShadow: isActive ? "0 4px 0 #92400E" : "none",
                fontFamily: "var(--font-display)",
                fontWeight: 900,
                fontSize: 12,
                color: isActive ? "#78350F" : "#FFFFFF",
              }}
            >
              {m === "guided" ? "IKUTI LAGU" : "MAIN BEBAS"}
            </motion.button>
          );
        })}
      </div>

      {/* Song Status Banner */}
      <div style={{ padding: "0 18px", zIndex: 10 }}>
        <div
          style={{
            borderRadius: 24,
            backgroundColor: "rgba(255,255,255,0.95)",
            border: "4px solid #FFFFFF",
            boxShadow: "0 6px 0 #4C1D95",
            padding: "10px 14px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 6,
          }}
        >
          {mode === "guided" ? (
            <>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span
                  style={{
                    fontFamily: "var(--font-display)",
                    fontWeight: 900,
                    fontSize: 12,
                    color: "#7C3AED",
                  }}
                >
                  Lagu {songIdx + 1}/{RAINBOW_SONGS.length}
                </span>
                <span
                  style={{
                    fontFamily: "var(--font-display)",
                    fontWeight: 900,
                    fontSize: 16,
                    color: "#1E1B4B",
                  }}
                >
                  {currentSong.title}
                </span>
              </div>

              {/* Note dots progress */}
              <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap", justifyContent: "center" }}>
                {currentSong.notes.map((nIdx, i) => {
                  const noteMeta = RAINBOW_NOTES[nIdx];
                  const isDone = i < stepIdx || songBusy;
                  const isCurrent = i === stepIdx && !songBusy;
                  return (
                    <motion.div
                      key={`${songIdx}-dot-${i}`}
                      animate={isCurrent ? { scale: [1, 1.24, 1] } : undefined}
                      transition={{ duration: 0.9, repeat: Infinity }}
                      style={{
                        width: isCurrent ? 30 : 24,
                        height: isCurrent ? 30 : 24,
                        borderRadius: 999,
                        backgroundColor: isDone || isCurrent ? noteMeta.color : "#E2E8F0",
                        border: isCurrent ? "3px solid #1E1B4B" : "2px solid #FFFFFF",
                        boxShadow: isCurrent ? `0 3px 0 ${noteMeta.lip}` : "none",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontFamily: "var(--font-display)",
                        fontWeight: 900,
                        fontSize: isCurrent ? 10 : 9,
                        color: "#FFFFFF",
                        textShadow: `0 1px 0 ${noteMeta.lip}`,
                      }}
                    >
                      {isDone ? "★" : noteMeta.solfege}
                    </motion.div>
                  );
                })}
              </div>
            </>
          ) : (
            <span
              style={{
                fontFamily: "var(--font-display)",
                fontWeight: 900,
                fontSize: 15,
                color: "#6D28D9",
              }}
            >
              Ketuk tuts warna sesuka hatimu!
            </span>
          )}
        </div>
      </div>

      {/* Cheering Mascot Band */}
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "flex-end",
          gap: 6,
          padding: "14px 12px 6px",
          zIndex: 10,
        }}
      >
        {BAND_MASCOTS.map((m, idx) => (
          <motion.img
            key={`${m.id}-${mascotBounceKey}`}
            src={m.src}
            alt={m.alt}
            initial={mascotBounceKey > 0 ? { y: -12, scale: 1.08 } : false}
            animate={{ y: 0, scale: 1 }}
            transition={{ type: "spring", stiffness: 360, damping: 16, delay: idx * 0.02 }}
            style={{
              width: idx === 1 ? 82 : 66,
              height: idx === 1 ? 82 : 66,
              objectFit: "contain",
              filter: "drop-shadow(0 6px 10px rgba(15,23,42,0.28))",
            }}
          />
        ))}
      </div>

      {/* 7 Glossy Rainbow Candy Piano Keys */}
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
          padding: "6px 14px 24px",
          gap: 8,
          zIndex: 10,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
            gap: 6,
            height: 230,
          }}
        >
          {RAINBOW_NOTES.map((note) => {
            const isTarget = mode === "guided" && !songBusy && targetNote === note.index;
            const isPressed = activeKey === note.index;
            const keyHeight = 224 - note.index * 11;

            return (
              <motion.button
                key={note.index}
                whileTap={{ scaleY: 0.94, y: 6 }}
                animate={isPressed ? { y: 6, scale: 0.97 } : isTarget ? { y: [0, -6, 0] } : { y: 0 }}
                transition={isTarget ? { duration: 1.0, repeat: Infinity } : { duration: 0.12 }}
                aria-label={`Nada ${note.solfege}`}
                onPointerDown={() => handleKeyTap(note.index)}
                style={{
                  position: "relative",
                  flex: 1,
                  height: keyHeight,
                  borderRadius: 18,
                  background: `linear-gradient(180deg, ${note.color} 0%, ${note.shade} 100%)`,
                  border: isTarget ? "4px solid #FFE14D" : "3px solid #FFFFFF",
                  boxShadow: isTarget
                    ? `0 6px 0 ${note.lip}, 0 0 18px rgba(255,225,77,0.85)`
                    : `0 6px 0 ${note.lip}, 0 8px 14px rgba(0,0,0,0.22)`,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "12px 2px 14px",
                  overflow: "hidden",
                }}
              >
                <GlossBar insetX={6} top={5} height={7} opacity={0.45} />

                <div style={{ marginTop: 6 }}>
                  {isTarget ? (
                    <StarIcon size={18} color="#FFE14D" strokeColor="#1E1B4B" />
                  ) : (
                    <div
                      style={{
                        width: 10,
                        height: 10,
                        borderRadius: 999,
                        backgroundColor: "rgba(255,255,255,0.65)",
                      }}
                    />
                  )}
                </div>

                <span
                  className="titan-clean"
                  style={{
                    fontSize: 14,
                    color: "#FFFFFF",
                    textShadow: `0 2px 0 ${note.lip}`,
                  }}
                >
                  {note.solfege}
                </span>
              </motion.button>
            );
          })}
        </div>

        {/* Wooden Xylophone Base Bar */}
        <div
          style={{
            width: "100%",
            height: 16,
            borderRadius: 999,
            background: "linear-gradient(180deg, #92400E 0%, #451A03 100%)",
            border: "2.5px solid #FDE68A",
            boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
          }}
        />
      </div>
    </div>
  );
};
