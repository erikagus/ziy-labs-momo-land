import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, PanInfo } from "framer-motion";
import { ArtItemId, ItemArt } from "../components/GameIllustrations";
import { GamePromptBanner } from "../components/GamePromptBanner";
import { GameTopBar } from "../components/GameTopBar";
import { ConfettiBurst, FloatingStarPop } from "../components/JuiceEffects";
import {
  playBoing,
  playComboFanfare,
  playPropSurprise,
  playSplash,
  playSquishPop,
  speakId,
  unlockAudio,
} from "../utils/audio";
import { HabitatAnimalDef, HabitatId, pickHabitatAnimals } from "../utils/gameLogic";
import { impactLight, notifySuccess } from "../utils/haptics";

interface DragHabitatGameProps {
  stars: number;
  onAddStars: (delta: number) => void;
  onBack: () => void;
  onOpenSettings: () => void;
  onComplete: () => void;
}

const VOICED_ANIMALS: ReadonlySet<string> = new Set(["monkey", "fish", "penguin", "bird"]);

export const DragHabitatGame: React.FC<DragHabitatGameProps> = ({
  stars,
  onAddStars,
  onBack,
  onOpenSettings,
  onComplete,
}) => {
  const animals = useMemo(() => pickHabitatAnimals(), []);
  const forestRef = useRef<HTMLButtonElement | null>(null);
  const oceanRef = useRef<HTMLButtonElement | null>(null);

  const [placed, setPlaced] = useState<Record<string, HabitatId>>({});
  const [selectedId, setSelectedId] = useState<ArtItemId | null>(null);
  const [wrongId, setWrongId] = useState<ArtItemId | null>(null);
  const [burstKey, setBurstKey] = useState(0);

  useEffect(() => {
    speakId("Yuk antar hewan ke rumahnya!");
  }, []);

  const placeAnimal = (animal: HabitatAnimalDef, target: HabitatId) => {
    unlockAudio();
    if (animal.habitat === target) {
      const nextPlaced = { ...placed, [animal.id]: target };
      setPlaced(nextPlaced);
      setSelectedId(null);
      setBurstKey((k) => k + 1);
      if (target === "ocean") {
        playSplash();
      } else {
        playPropSurprise("bush");
      }
      playComboFanfare(Object.keys(nextPlaced).length);
      void notifySuccess();
      onAddStars(1);

      const habitatVoiceMap: Record<string, string> = {
        monkey: "Yey! Monyet senang pulang ke hutan!",
        bird: "Yey! Burung terbang ke hutan!",
        fish: "Yey! Ikan berenang di laut!",
        penguin: "Yey! Penguin main di laut!",
      };
      speakId(habitatVoiceMap[animal.id] ?? "Yey! Hebat banget!");

      if (Object.keys(nextPlaced).length >= animals.length) {
        window.setTimeout(onComplete, 1300);
      }
    } else {
      playBoing();
      void impactLight();
      setWrongId(animal.id);
      speakId("Coba rumah yang satunya ya!");
      window.setTimeout(() => setWrongId(null), 450);
    }
  };

  const handleDragEnd = (animal: HabitatAnimalDef, info: PanInfo) => {
    const px = info.point.x;
    const py = info.point.y;

    const inRect = (rect?: DOMRect) =>
      rect ? px >= rect.left - 12 && px <= rect.right + 12 && py >= rect.top - 12 && py <= rect.bottom + 12 : false;

    if (inRect(forestRef.current?.getBoundingClientRect())) {
      placeAnimal(animal, "forest");
    } else if (inRect(oceanRef.current?.getBoundingClientRect())) {
      placeAnimal(animal, "ocean");
    }
  };

  const handleHabitatTap = (habitat: HabitatId) => {
    if (!selectedId) {
      unlockAudio();
      playPropSurprise(habitat === "forest" ? "bush" : "basket");
      speakId(habitat === "forest" ? "Ini rumah hutan yang sejuk!" : "Ini rumah laut yang biru!");
      return;
    }
    const animal = animals.find((a) => a.id === selectedId);
    if (animal) {
      placeAnimal(animal, habitat);
    }
  };

  const renderPlacedBadges = (habitat: HabitatId) => {
    const list = animals.filter((a) => placed[a.id] === habitat);
    if (list.length === 0) return null;
    return (
      <div
        style={{
          position: "absolute",
          bottom: 10,
          left: 8,
          right: 8,
          display: "flex",
          justifyContent: "center",
          gap: 8,
          zIndex: 4,
        }}
      >
        {list.map((a) => (
          <motion.div
            key={a.id}
            initial={{ scale: 0, rotate: -20 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 360, damping: 16 }}
            style={{
              backgroundColor: "#FFFFFF",
              borderRadius: 999,
              padding: 4,
              border: "2.5px solid #4ADE80",
              boxShadow: "0 4px 10px rgba(18,21,31,0.22)",
            }}
          >
            <ItemArt id={a.id} size={38} borderRadius={999} />
          </motion.div>
        ))}
      </div>
    );
  };

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        backgroundColor: "#38BDF8",
        backgroundImage:
          'linear-gradient(180deg, rgba(14,165,233,0.24) 0%, rgba(56,189,248,0.14) 100%), url("./assets/bg-balon-empty.jpg")',
        backgroundSize: "cover",
        backgroundPosition: "center",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
    >
      <ConfettiBurst triggerKey={burstKey} count={20} originY="34%" />
      <FloatingStarPop burstKey={burstKey} text="+1" />

      <GameTopBar stars={stars} onBack={onBack} onOpenSettings={onOpenSettings} />

      <GamePromptBanner
        text="Seret hewan ke rumahnya!"
        theme="cream"
        onSpeak={() => {
          unlockAudio();
          speakId("Yuk antar hewan ke rumahnya!");
        }}
      />

      {/* 2 3D Habitat Diorama Drop Zones */}
      <div style={{ display: "flex", gap: 14, padding: "4px 18px 14px" }}>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
          <div
            className="titan-clean"
            style={{
              padding: "5px 22px",
              borderRadius: 999,
              backgroundColor: "#047857",
              border: "3px solid #FFFFFF",
              boxShadow: "0 3px 0 #064E3B",
              fontSize: 16,
              color: "#FFFFFF",
            }}
          >
            Hutan
          </div>
          <motion.button
            ref={forestRef}
            whileTap={{ scale: 0.96 }}
            animate={selectedId ? { scale: [1, 1.03, 1] } : undefined}
            transition={{ duration: 1.1, repeat: Infinity }}
            onPointerDown={() => handleHabitatTap("forest")}
            style={{
              position: "relative",
              width: "100%",
              height: 150,
              borderRadius: 24,
              border: selectedId ? "4px dashed #FEF08A" : "4px solid #FFFFFF",
              boxShadow: "0 6px 0 #0369A1",
              overflow: "hidden",
            }}
          >
            <img
              src="./assets/art/card-habitat-forest.webp"
              alt="Hutan"
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
            {renderPlacedBadges("forest")}
          </motion.button>
        </div>

        <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
          <div
            className="titan-clean"
            style={{
              padding: "5px 24px",
              borderRadius: 999,
              backgroundColor: "#1D4ED8",
              border: "3px solid #FFFFFF",
              boxShadow: "0 3px 0 #1E3A8A",
              fontSize: 16,
              color: "#FFFFFF",
            }}
          >
            Laut
          </div>
          <motion.button
            ref={oceanRef}
            whileTap={{ scale: 0.96 }}
            animate={selectedId ? { scale: [1, 1.03, 1] } : undefined}
            transition={{ duration: 1.1, repeat: Infinity }}
            onPointerDown={() => handleHabitatTap("ocean")}
            style={{
              position: "relative",
              width: "100%",
              height: 150,
              borderRadius: 24,
              border: selectedId ? "4px dashed #FEF08A" : "4px solid #FFFFFF",
              boxShadow: "0 6px 0 #0369A1",
              overflow: "hidden",
            }}
          >
            <img
              src="./assets/art/card-habitat-ocean.webp"
              alt="Laut"
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
            {renderPlacedBadges("ocean")}
          </motion.button>
        </div>
      </div>

      {/* Bottom White Rounded 3D Animal Tray */}
      <div style={{ flex: 1, padding: "0 18px 22px", display: "flex" }}>
        <div
          style={{
            flex: 1,
            borderRadius: 30,
            backgroundColor: "#FFFFFF",
            border: "4px solid #E0F2FE",
            boxShadow: "0 7px 0 #0369A1",
            padding: 14,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            gap: 12,
          }}
        >
          {[0, 2].map((rowStart) => (
            <div key={rowStart} style={{ display: "flex", gap: 12, flex: 1 }}>
              {animals.slice(rowStart, rowStart + 2).map((animal) => {
                const isPlaced = Boolean(placed[animal.id]);
                const isSelected = selectedId === animal.id;
                const isWrong = wrongId === animal.id;

                return (
                  <div
                    key={animal.id}
                    style={{
                      position: "relative",
                      flex: 1,
                      borderRadius: 22,
                      backgroundColor: isPlaced ? "#F1F5F9" : "#FFFFFF",
                      border: isSelected ? "3.5px solid #38BDF8" : "2.5px solid #BAE6FD",
                      boxShadow: isSelected ? "0 0 0 4px rgba(56,189,248,0.22)" : "none",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    {!isPlaced && (
                      <motion.div
                        drag
                        dragSnapToOrigin
                        dragElastic={0.85}
                        whileDrag={{ scale: 1.2, rotate: 4, zIndex: 60 }}
                        animate={isWrong ? { x: [-9, 9, -6, 6, 0] } : { x: 0 }}
                        onTap={() => {
                          unlockAudio();
                          playSquishPop();
                          void impactLight();
                          setSelectedId(animal.id);
                          if (VOICED_ANIMALS.has(animal.id)) {
                            speakId(animal.name);
                          }
                        }}
                        onDragEnd={(_e, info) => handleDragEnd(animal, info)}
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: 4,
                          touchAction: "none",
                          cursor: "grab",
                        }}
                      >
                        <ItemArt id={animal.id} size={90} borderRadius={16} />
                        <div
                          style={{
                            padding: "3px 16px",
                            borderRadius: 999,
                            backgroundColor: "#0369A1",
                            fontFamily: "var(--font-display)",
                            fontWeight: 900,
                            fontSize: 13,
                            color: "#FFFFFF",
                          }}
                        >
                          {animal.name}
                        </div>
                      </motion.div>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
