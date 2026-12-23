import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArtItemId, ItemArt } from "../components/GameIllustrations";
import { GamePromptBanner } from "../components/GamePromptBanner";
import { GameTopBar } from "../components/GameTopBar";
import { CheckIcon } from "../components/Icons";
import { ConfettiBurst, FloatingStarPop, GlossBar } from "../components/JuiceEffects";
import { playBoing, playCardFlip, playComboFanfare, speakId, speakRandomPraise, unlockAudio } from "../utils/audio";
import { impactLight, notifySuccess } from "../utils/haptics";

interface MatchCardGameProps {
  stars: number;
  onAddStars: (delta: number) => void;
  onBack: () => void;
  onOpenSettings: () => void;
  onComplete: () => void;
}

interface CardSlot {
  uid: number;
  item: ArtItemId;
}

function buildDeck(items: ArtItemId[]): CardSlot[] {
  const pairs = [...items, ...items].map((item, idx) => ({ uid: idx, item }));
  for (let i = pairs.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pairs[i], pairs[j]] = [pairs[j], pairs[i]];
  }
  return pairs;
}

const STAGE_POOL: ArtItemId[][] = [
  ["momo-portrait", "koko-portrait", "piko-portrait"],
  ["momo-portrait", "koko-portrait", "lulu-portrait", "piko-portrait", "fish", "bird"],
];

export const MatchCardGame: React.FC<MatchCardGameProps> = ({
  stars,
  onAddStars,
  onBack,
  onOpenSettings,
  onComplete,
}) => {
  const [stage, setStage] = useState(0);
  const [deck, setDeck] = useState<CardSlot[]>(() => buildDeck(STAGE_POOL[0]));
  const [peekingAll, setPeekingAll] = useState(true);
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<Record<number, boolean>>({});
  const [busy, setBusy] = useState(false);
  const [burstKey, setBurstKey] = useState(0);
  const [combo, setCombo] = useState(0);

  useEffect(() => {
    setPeekingAll(true);
    speakId("Yuk cocokkan kartu yang sama!");
    const timer = window.setTimeout(() => setPeekingAll(false), 1250);
    return () => window.clearTimeout(timer);
  }, [stage]);

  const handleCardTap = (idx: number) => {
    if (peekingAll || busy || matched[idx] || flipped.includes(idx)) return;
    unlockAudio();
    playCardFlip();
    void impactLight();

    const nextFlipped = [...flipped, idx];
    setFlipped(nextFlipped);

    if (nextFlipped.length === 2) {
      setBusy(true);
      const [firstIdx, secondIdx] = nextFlipped;
      if (deck[firstIdx].item === deck[secondIdx].item) {
        const nextMatched = { ...matched, [firstIdx]: true, [secondIdx]: true };
        const nextCombo = combo + 1;
        setMatched(nextMatched);
        setCombo(nextCombo);
        setFlipped([]);
        setBusy(false);
        setBurstKey((k) => k + 1);
        playComboFanfare(nextCombo);
        void notifySuccess();
        onAddStars(2);
        speakRandomPraise();

        if (Object.keys(nextMatched).length === deck.length) {
          window.setTimeout(() => {
            if (stage === 0) {
              setStage(1);
              setDeck(buildDeck(STAGE_POOL[1]));
              setMatched({});
              setFlipped([]);
            } else {
              onComplete();
            }
          }, 900);
        }
      } else {
        setCombo(0);
        window.setTimeout(() => {
          playBoing();
          setFlipped([]);
          setBusy(false);
        }, 620);
      }
    }
  };

  const rowsCount = stage === 0 ? 2 : 4;
  const colsCount = 3;
  const matchedPairs = Math.floor(Object.keys(matched).length / 2);
  const totalPairs = deck.length / 2;

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        backgroundImage: 'url("./assets/art/bg-honeycomb.webp")',
        backgroundSize: "cover",
        backgroundPosition: "center",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
    >
      <ConfettiBurst triggerKey={burstKey} count={22} originY="50%" />
      <FloatingStarPop burstKey={burstKey} text="+2" />

      <GameTopBar stars={stars} onBack={onBack} onOpenSettings={onOpenSettings} />

      <GamePromptBanner
        text="COCOKKAN!"
        theme="blue"
        badgeText={`${matchedPairs} / ${totalPairs}`}
        onSpeak={() => {
          unlockAudio();
          speakId("Yuk cocokkan kartu yang sama!");
        }}
      />

      {/* Honeycomb 3D Flip Memory Grid */}
      <div
        style={{
          flex: 1,
          padding: "8px 18px 24px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 12,
        }}
      >
        {Array.from({ length: rowsCount }).map((_, rowIdx) => (
          <div key={rowIdx} style={{ display: "flex", gap: 12, flex: 1, maxHeight: stage === 0 ? 184 : 124 }}>
            {Array.from({ length: colsCount }).map((__, colIdx) => {
              const cardIndex = rowIdx * colsCount + colIdx;
              const slot = deck[cardIndex];
              if (!slot) return null;

              const isOpen = peekingAll || Boolean(matched[cardIndex]) || flipped.includes(cardIndex);
              const isMatched = Boolean(matched[cardIndex]);
              const isCoralBack = (rowIdx + colIdx) % 2 === 1;

              return (
                <div key={`${stage}-${slot.uid}`} className="perspective-1000" style={{ flex: 1, height: "100%" }}>
                  <motion.button
                    whileTap={{ scale: 0.92 }}
                    animate={{ rotateY: isOpen ? 180 : 0 }}
                    transition={{ type: "spring", stiffness: 300, damping: 22 }}
                    onPointerDown={() => handleCardTap(cardIndex)}
                    className="preserve-3d"
                    style={{
                      position: "relative",
                      width: "100%",
                      height: "100%",
                    }}
                  >
                    {/* Front (Hidden Jelly "?" Back) */}
                    <div
                      className="backface-hidden"
                      style={{
                        position: "absolute",
                        inset: 0,
                        borderRadius: 22,
                        background: isCoralBack
                          ? "linear-gradient(180deg, #FB7185 0%, #E11D48 100%)"
                          : "linear-gradient(180deg, #38BDF8 0%, #0284C7 100%)",
                        border: "4px solid #FFFFFF",
                        boxShadow: isCoralBack ? "0 6px 0 #9F1239" : "0 6px 0 #0369A1",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        overflow: "hidden",
                      }}
                    >
                      <GlossBar insetX={10} top={5} height={9} opacity={0.42} />
                      <span
                        className="titan-clean"
                        style={{
                          fontSize: stage === 0 ? 40 : 32,
                          color: "#FFFFFF",
                          textShadow: isCoralBack ? "0 3px 0 #9F1239" : "0 3px 0 #0369A1",
                        }}
                      >
                        ?
                      </span>
                    </div>

                    {/* Back (Revealed 3D Portrait) */}
                    <div
                      className="backface-hidden"
                      style={{
                        position: "absolute",
                        inset: 0,
                        transform: "rotateY(180deg)",
                        borderRadius: 22,
                        backgroundColor: "#FFFBEB",
                        border: isMatched ? "4px solid #22C55E" : "4px solid #FFFFFF",
                        boxShadow: isMatched ? "0 6px 0 #15803D" : "0 6px 0 #B45309",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        padding: 6,
                      }}
                    >
                      <ItemArt
                        id={slot.item}
                        size={stage === 0 ? 104 : 88}
                        borderRadius={14}
                      />

                      {isMatched && (
                        <div
                          style={{
                            position: "absolute",
                            top: 6,
                            right: 6,
                            width: 22,
                            height: 22,
                            borderRadius: 999,
                            backgroundColor: "#22C55E",
                            border: "2px solid #FFFFFF",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <CheckIcon size={12} color="#FFFFFF" />
                        </div>
                      )}
                    </div>
                  </motion.button>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
};
