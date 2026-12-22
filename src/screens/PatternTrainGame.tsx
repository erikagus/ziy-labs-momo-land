import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ART_REGISTRY, ArtItemId, ItemArt } from "../components/GameIllustrations";
import { GamePromptBanner } from "../components/GamePromptBanner";
import { GameTopBar } from "../components/GameTopBar";
import { GhostHandHint, useIdleHint } from "../components/GhostHandHint";
import { CheckIcon, StarIcon } from "../components/Icons";
import { ConfettiBurst, FloatingStarPop, GlossBar } from "../components/JuiceEffects";
import {
  playBoing,
  playComboFanfare,
  playSquishPop,
  speakId,
  speakRandomPraise,
  speakRandomRetry,
  unlockAudio,
} from "../utils/audio";
import { buildPatternRounds } from "../utils/gameLogic";
import { impactLight, notifySuccess } from "../utils/haptics";

interface PatternTrainGameProps {
  stars: number;
  onAddStars: (delta: number) => void;
  onBack: () => void;
  onOpenSettings: () => void;
  onComplete: () => void;
}

const CARRIAGE_COLORS = [
  { bg: "#FEF3C7", lip: "#D97706" },
  { bg: "#DBEAFE", lip: "#2563EB" },
  { bg: "#FCE7F3", lip: "#DB2777" },
  { bg: "#DCFCE7", lip: "#16A34A" },
];

export const PatternTrainGame: React.FC<PatternTrainGameProps> = ({
  stars,
  onAddStars,
  onBack,
  onOpenSettings,
  onComplete,
}) => {
  const rounds = useMemo(() => buildPatternRounds(5), []);
  const [roundIdx, setRoundIdx] = useState(0);
  const [solved, setSolved] = useState(false);
  const [wrongItem, setWrongItem] = useState<string | null>(null);
  const [burstKey, setBurstKey] = useState(0);

  const current = rounds[roundIdx];
  const showHint = useIdleHint(4800, !solved);
  const correctIdx = current.options.findIndex((o) => o === current.answer);

  useEffect(() => {
    speakId("Ayo belajar seru bareng Momo!");
  }, [roundIdx]);

  const handlePick = (itemId: string) => {
    if (solved) return;
    unlockAudio();

    if (itemId === current.answer) {
      setSolved(true);
      setBurstKey((k) => k + 1);
      playSquishPop();
      playComboFanfare(roundIdx + 1);
      void notifySuccess();
      onAddStars(2);
      speakRandomPraise();

      window.setTimeout(() => {
        if (roundIdx + 1 >= rounds.length) {
          onComplete();
        } else {
          setRoundIdx((r) => r + 1);
          setSolved(false);
        }
      }, 1350);
    } else {
      playBoing();
      void impactLight();
      setWrongItem(itemId);
      speakRandomRetry();
      window.setTimeout(() => setWrongItem(null), 420);
    }
  };

  const hintX = correctIdx === 0 ? "20%" : correctIdx === 1 ? "50%" : "80%";
  const isLongTrain = current.sequence.length >= 4;
  const slotSize = isLongTrain ? 58 : 68;

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        backgroundColor: "#86EFAC",
        backgroundImage:
          'linear-gradient(180deg, rgba(14,165,233,0.18) 0%, rgba(255,255,255,0) 45%, rgba(22,163,74,0.16) 100%), url("./assets/bg-cilukba-empty.jpg")',
        backgroundSize: "cover",
        backgroundPosition: "center",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
    >
      <ConfettiBurst triggerKey={burstKey} count={24} originY="44%" />
      <FloatingStarPop burstKey={burstKey} text="+2" />

      <GameTopBar
        stars={stars}
        title="KERETA POLA"
        titleColor="#FFE14D"
        titleShadow="#0C4A6E"
        onBack={onBack}
        onOpenSettings={onOpenSettings}
      />

      {/* Round stars */}
      <div style={{ display: "flex", justifyContent: "center", gap: 8, padding: "2px 0 6px", zIndex: 10 }}>
        {rounds.map((_, idx) => (
          <StarIcon
            key={idx}
            size={22}
            color={idx < roundIdx || (idx === roundIdx && solved) ? "#FACC15" : "rgba(255,255,255,0.6)"}
            strokeColor="#0C4A6E"
          />
        ))}
      </div>

      <GamePromptBanner
        text="Lengkapi kereta pola!"
        theme="cream"
        badgeText={`${roundIdx + 1}/${rounds.length}`}
        onSpeak={() => speakId("Ayo belajar seru bareng Momo!")}
      />

      {/* Friendly Momo Conductor */}
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 10, paddingTop: 10, zIndex: 10 }}>
        <motion.img
          src="./assets/art/momo-explorer-map.png"
          alt="Masinis Momo"
          animate={solved ? { y: [0, -10, 0] } : { y: [0, -4, 0] }}
          transition={{ duration: solved ? 0.5 : 2, repeat: solved ? 2 : Infinity, ease: "easeInOut" }}
          style={{
            width: 82,
            height: 82,
            objectFit: "contain",
            filter: "drop-shadow(0 8px 14px rgba(15,23,42,0.22))",
          }}
        />
        <div
          style={{
            padding: "8px 14px",
            borderRadius: 18,
            backgroundColor: "rgba(255,255,255,0.94)",
            border: "3px solid #FFFFFF",
            boxShadow: "0 4px 0 #0369A1",
            maxWidth: 210,
          }}
        >
          <span
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 900,
              fontSize: 13,
              color: "#0C4A6E",
              lineHeight: "17px",
            }}
          >
            {solved
              ? "Tuuut! Pola keretanya benar!"
              : "Lihat urutannya, gambar apa ya selanjutnya?"}
          </span>
        </div>
      </div>

      {/* Candy Train & Track Stage */}
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          padding: "8px 12px",
          zIndex: 10,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: isLongTrain ? 6 : 8,
            width: "100%",
          }}
        >
          {/* Cute Mini Locomotive Nose */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              flexShrink: 0,
            }}
          >
            <div
              style={{
                width: 14,
                height: 12,
                borderRadius: "4px 4px 0 0",
                backgroundColor: "#334155",
                marginBottom: -2,
              }}
            />
            <div
              style={{
                position: "relative",
                width: isLongTrain ? 42 : 48,
                height: slotSize,
                borderRadius: "18px 12px 12px 12px",
                background: "linear-gradient(180deg, #FB7185 0%, #E11D48 100%)",
                border: "3.5px solid #FFFFFF",
                boxShadow: "0 5px 0 #9F1239",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <div
                style={{
                  width: 16,
                  height: 16,
                  borderRadius: 999,
                  backgroundColor: "#FEF08A",
                  border: "2.5px solid #FFFFFF",
                }}
              />
            </div>
            <div style={{ display: "flex", gap: 6, marginTop: -4 }}>
              <div style={{ width: 13, height: 13, borderRadius: 999, backgroundColor: "#1E293B", border: "2.5px solid #FDE047" }} />
              <div style={{ width: 13, height: 13, borderRadius: 999, backgroundColor: "#1E293B", border: "2.5px solid #FDE047" }} />
            </div>
          </div>

          {/* Sequence Carriages */}
          {current.sequence.map((itemId, idx) => {
            const palette = CARRIAGE_COLORS[idx % CARRIAGE_COLORS.length];
            return (
              <div key={`${roundIdx}-car-${idx}`} style={{ display: "flex", flexDirection: "column", alignItems: "center", flexShrink: 0 }}>
                <div
                  style={{
                    width: slotSize,
                    height: slotSize,
                    borderRadius: 16,
                    backgroundColor: palette.bg,
                    border: "3.5px solid #FFFFFF",
                    boxShadow: `0 5px 0 ${palette.lip}`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: 4,
                  }}
                >
                  <ItemArt id={itemId as ArtItemId} size={slotSize - 14} borderRadius={10} />
                </div>
                <div style={{ display: "flex", gap: 12, marginTop: -4 }}>
                  <div style={{ width: 12, height: 12, borderRadius: 999, backgroundColor: "#1E293B", border: "2px solid #FFFFFF" }} />
                  <div style={{ width: 12, height: 12, borderRadius: 999, backgroundColor: "#1E293B", border: "2px solid #FFFFFF" }} />
                </div>
              </div>
            );
          })}

          {/* Mystery ? Carriage */}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", flexShrink: 0 }}>
            <motion.div
              animate={
                solved
                  ? { scale: [1, 1.18, 1] }
                  : { scale: [1, 1.07, 1], borderColor: ["#FFE14D", "#FFFFFF", "#FFE14D"] }
              }
              transition={{ duration: solved ? 0.45 : 1.3, repeat: solved ? 0 : Infinity }}
              style={{
                width: slotSize,
                height: slotSize,
                borderRadius: 16,
                backgroundColor: solved ? "#DCFCE7" : "#FEF08A",
                border: solved ? "3.5px solid #22C55E" : "3.5px dashed #B45309",
                boxShadow: solved ? "0 5px 0 #14532D" : "0 5px 0 #B45309",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: 4,
              }}
            >
              {solved ? (
                <ItemArt id={current.answer as ArtItemId} size={slotSize - 14} borderRadius={10} />
              ) : (
                <span
                  className="titan-clean"
                  style={{ fontSize: isLongTrain ? 26 : 32, color: "#92400E" }}
                >
                  ?
                </span>
              )}
            </motion.div>
            <div style={{ display: "flex", gap: 12, marginTop: -4 }}>
              <div style={{ width: 12, height: 12, borderRadius: 999, backgroundColor: "#1E293B", border: "2px solid #FFFFFF" }} />
              <div style={{ width: 12, height: 12, borderRadius: 999, backgroundColor: "#1E293B", border: "2px solid #FFFFFF" }} />
            </div>
          </div>
        </div>

        {/* Wooden Track Line */}
        <div
          style={{
            width: "96%",
            height: 10,
            marginTop: -2,
            borderRadius: 999,
            background: "repeating-linear-gradient(90deg, #78350F 0px, #78350F 18px, #B45309 18px, #B45309 28px)",
            border: "2px solid #451A03",
            boxShadow: "0 4px 10px rgba(0,0,0,0.2)",
          }}
        />
      </div>

      {/* 3 Big Sugar-Block Choices */}
      <div
        style={{
          display: "flex",
          gap: 12,
          padding: "8px 16px 26px",
          zIndex: 10,
        }}
      >
        {current.options.map((optId) => {
          const meta = ART_REGISTRY[optId as ArtItemId];
          const isCorrect = optId === current.answer;
          const isWrong = wrongItem === optId;
          const isChosenCorrect = solved && isCorrect;

          return (
            <motion.button
              key={`${roundIdx}-opt-${optId}`}
              whileTap={{ scale: 0.9, y: 4 }}
              animate={
                isChosenCorrect
                  ? { scale: [1, 1.12, 1] }
                  : isWrong
                    ? { x: [-6, 6, -5, 5, 0] }
                    : { scale: 1 }
              }
              transition={{ duration: 0.35 }}
              aria-label={meta.label}
              onPointerDown={() => handlePick(optId)}
              style={{
                position: "relative",
                flex: 1,
                height: 122,
                borderRadius: 24,
                background: isChosenCorrect
                  ? "linear-gradient(180deg, #4ADE80 0%, #16A34A 100%)"
                  : "linear-gradient(180deg, #FFFFFF 0%, #F1F5F9 100%)",
                border: "4px solid #FFFFFF",
                boxShadow: isChosenCorrect
                  ? "0 6px 0 #14532D"
                  : "0 6px 0 #0369A1, 0 10px 18px rgba(0,0,0,0.18)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 4,
                overflow: "hidden",
              }}
            >
              <GlossBar insetX={14} top={4} height={8} opacity={0.45} />
              <ItemArt id={optId as ArtItemId} size={68} borderRadius={14} />
              <span
                style={{
                  fontFamily: "var(--font-display)",
                  fontWeight: 900,
                  fontSize: 12,
                  color: isChosenCorrect ? "#FFFFFF" : "#1E293B",
                }}
              >
                {meta.label}
              </span>
              {isChosenCorrect && (
                <div
                  style={{
                    position: "absolute",
                    top: 6,
                    right: 6,
                    width: 24,
                    height: 24,
                    borderRadius: 999,
                    backgroundColor: "#FFFFFF",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <CheckIcon size={15} color="#15803D" />
                </div>
              )}
            </motion.button>
          );
        })}
      </div>

      <GhostHandHint visible={showHint} x={hintX} y="82%" />
    </div>
  );
};
