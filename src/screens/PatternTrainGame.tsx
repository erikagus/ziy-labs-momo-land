import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  RailwayTrackBar,
  SideLocomotiveSvg,
  SideWagonBaseSvg,
  WagonColor,
} from "../components/CandyTrainArt";
import { ART_REGISTRY, ArtItemId, ItemArt } from "../components/GameIllustrations";
import { GamePromptBanner } from "../components/GamePromptBanner";
import { GameTopBar } from "../components/GameTopBar";
import { CandyGlint } from "../components/GameUI";
import { GhostHandHint, useIdleHint } from "../components/GhostHandHint";
import { CheckIcon, StarIcon } from "../components/Icons";
import { ConfettiBurst, FloatingStarPop } from "../components/JuiceEffects";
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

const SEQUENCE_WAGON_COLORS: readonly WagonColor[] = ["blue", "coral", "emerald", "purple"];

const CARGO_FRAME_BORDERS: Record<WagonColor, string> = {
  blue: "#60A5FA",
  coral: "#FB7185",
  emerald: "#4ADE80",
  purple: "#C084FC",
  gold: "#F59E0B",
};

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
  // 4 wagons (ABAB): 92 + 4*64 = 348px | 5 wagons (AAB): 78 + 5*55 = 353px
  const locoW = isLongTrain ? 78 : 92;
  const wagonW = isLongTrain ? 55 : 64;
  const cargoSize = isLongTrain ? 45 : 53;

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

      {/* Side-View 3D Candy Train & Realistic Railway Track Stage */}
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          padding: "8px 8px",
          zIndex: 10,
        }}
      >
        <motion.div
          key={roundIdx}
          initial={{ x: 48, opacity: 0 }}
          animate={solved ? { x: 0, y: [0, -6, 0], opacity: 1 } : { x: 0, y: 0, opacity: 1 }}
          transition={
            solved
              ? { y: { duration: 0.45, repeat: 1 }, x: { type: "spring", stiffness: 260, damping: 22 } }
              : { type: "spring", stiffness: 260, damping: 22 }
          }
          style={{
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "center",
            width: "100%",
          }}
        >
          {/* Side-View 3D Candy Steam Locomotive with Animated Steam Puffs */}
          <motion.div
            animate={{ y: [0, -2, 0] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
            style={{
              position: "relative",
              display: "flex",
              alignItems: "flex-end",
              flexShrink: 0,
              zIndex: 3,
            }}
          >
            {[0, 1].map((puff) => (
              <motion.div
                key={puff}
                animate={{
                  y: [-2, -26],
                  x: [0, puff === 0 ? 12 : 24],
                  scale: [0.55, 1.25],
                  opacity: [0.88, 0],
                }}
                transition={{
                  duration: 1.7,
                  delay: puff * 0.85,
                  repeat: Infinity,
                  ease: "easeOut",
                }}
                style={{
                  position: "absolute",
                  top: 0,
                  left: Math.round(locoW * 0.2),
                  width: 14,
                  height: 14,
                  borderRadius: 999,
                  backgroundColor: "rgba(255, 255, 255, 0.94)",
                  pointerEvents: "none",
                }}
              />
            ))}
            <SideLocomotiveSvg width={locoW} />
          </motion.div>

          {/* Connected Sequence Cargo Wagons */}
          {current.sequence.map((itemId, idx) => {
            const color = SEQUENCE_WAGON_COLORS[idx % SEQUENCE_WAGON_COLORS.length];
            return (
              <div
                key={`${roundIdx}-car-${idx}`}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  flexShrink: 0,
                  marginLeft: -2,
                  zIndex: 2,
                }}
              >
                {/* Cargo Item Perched on the 3D Flatbed Deck */}
                <div
                  style={{
                    width: cargoSize,
                    height: cargoSize,
                    marginBottom: -7,
                    borderRadius: 13,
                    backgroundColor: "#FFFFFF",
                    border: `3px solid ${CARGO_FRAME_BORDERS[color]}`,
                    boxShadow: "0 4px 10px rgba(15,23,42,0.16)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: 3,
                    position: "relative",
                    zIndex: 2,
                  }}
                >
                  <ItemArt id={itemId as ArtItemId} size={cargoSize - 10} borderRadius={9} />
                </div>
                <SideWagonBaseSvg width={wagonW} color={color} />
              </div>
            );
          })}

          {/* Mystery ? Cargo Wagon */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              flexShrink: 0,
              marginLeft: -2,
              zIndex: 2,
            }}
          >
            <motion.div
              animate={solved ? { scale: [1, 1.16, 1] } : { scale: [1, 1.06, 1] }}
              transition={{ duration: solved ? 0.42 : 1.3, repeat: solved ? 0 : Infinity }}
              style={{
                width: cargoSize,
                height: cargoSize,
                marginBottom: -7,
                borderRadius: 13,
                backgroundColor: solved ? "#DCFCE7" : "#FEF08A",
                border: solved ? "3px solid #22C55E" : "3px dashed #B45309",
                boxShadow: solved
                  ? "0 4px 10px rgba(21,128,61,0.28)"
                  : "0 0 14px rgba(250,204,21,0.68)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: 3,
                position: "relative",
                zIndex: 2,
              }}
            >
              {solved ? (
                <ItemArt id={current.answer as ArtItemId} size={cargoSize - 10} borderRadius={9} />
              ) : (
                <span
                  className="titan-clean"
                  style={{ fontSize: isLongTrain ? 24 : 29, color: "#92400E" }}
                >
                  ?
                </span>
              )}
            </motion.div>
            <SideWagonBaseSvg width={wagonW} color={solved ? "emerald" : "gold"} />
          </div>
        </motion.div>

        <RailwayTrackBar />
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
              whileTap={{ scaleX: 1.045, scaleY: 0.91, y: 4 }}
              animate={
                isChosenCorrect
                  ? { scale: [1, 1.12, 1] }
                  : isWrong
                    ? { x: [-6, 6, -5, 5, 0] }
                    : { scale: 1 }
              }
              transition={{ type: "spring", stiffness: 520, damping: 18 }}
              aria-label={meta.label}
              onPointerDown={() => handlePick(optId)}
              style={{
                position: "relative",
                flex: 1,
                height: 124,
                borderRadius: 22,
                backgroundColor: isChosenCorrect ? "#0F7A21" : "#CBD5E1",
                border: "3px solid #0F1F4B",
                padding: 0,
                paddingBottom: 6,
                boxShadow: "0 8px 16px rgba(15,31,75,0.22)",
                display: "flex",
                alignItems: "stretch",
                justifyContent: "stretch",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  position: "relative",
                  flex: 1,
                  borderRadius: 18,
                  background: isChosenCorrect
                    ? "linear-gradient(180deg, #86F85E 0%, #22C55E 100%)"
                    : "linear-gradient(180deg, #FFFFFF 0%, #F1F5F9 100%)",
                  boxShadow: "inset 0 2.5px 0 rgba(255,255,255,0.8)",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 4,
                  overflow: "hidden",
                }}
              >
                <CandyGlint top={5} left={10} width={16} height={4} />
                <ItemArt id={optId as ArtItemId} size={66} borderRadius={14} />
                <span
                  style={{
                    fontFamily: "var(--font-display)",
                    fontWeight: 900,
                    fontSize: 12,
                    color: isChosenCorrect ? "#FFFFFF" : "#0F1F4B",
                    textShadow: isChosenCorrect ? "0 1.5px 0 #0F1F4B" : "none",
                  }}
                >
                  {meta.label}
                </span>
              </div>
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
                    border: "2px solid #0F1F4B",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <CheckIcon size={14} color="#15803D" />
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
