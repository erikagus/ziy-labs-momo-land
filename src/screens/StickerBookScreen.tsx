import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { GameTopBar } from "../components/GameTopBar";
import { CrownIcon, GiftIcon, LockIcon, StarIcon } from "../components/Icons";
import { ConfettiBurst, GlossBar } from "../components/JuiceEffects";
import {
  playCelebration,
  playSquishPop,
  playStarFly,
  playTouchSparkle,
  speakId,
  speakRandomPraise,
  unlockAudio,
} from "../utils/audio";
import { impactLight, impactMedium, notifySuccess } from "../utils/haptics";
import {
  STICKERS,
  STICKER_COST,
  StickerDef,
  canUnlockSticker,
} from "../utils/stickers";

interface StickerBookScreenProps {
  stars: number;
  unlockedStickers: string[];
  onUnlockSticker: () => StickerDef | null;
  onBack: () => void;
  onPlayGames: () => void;
  onOpenSettings: () => void;
}

export const StickerBookScreen: React.FC<StickerBookScreenProps> = ({
  stars,
  unlockedStickers,
  onUnlockSticker,
  onBack,
  onPlayGames,
  onOpenSettings,
}) => {
  const [burstKey, setBurstKey] = useState(0);
  const [revealedSticker, setRevealedSticker] = useState<StickerDef | null>(null);
  const [bouncedId, setBouncedId] = useState<string | null>(null);

  const ownedSet = new Set(unlockedStickers);
  const ownedCount = STICKERS.filter((s) => ownedSet.has(s.id)).length;
  const allCollected = ownedCount >= STICKERS.length;
  const canOpenGift = canUnlockSticker(stars, unlockedStickers);
  const missingStars = Math.max(0, STICKER_COST - stars);
  const progressPercent = Math.round((ownedCount / STICKERS.length) * 100);

  const handleOpenGift = () => {
    unlockAudio();
    if (!canOpenGift) {
      playSquishPop();
      void impactLight();
      return;
    }
    const won = onUnlockSticker();
    if (!won) return;
    playCelebration();
    void notifySuccess();
    speakRandomPraise();
    setBurstKey((k) => k + 1);
    setRevealedSticker(won);
  };

  const handleStickerTap = (sticker: StickerDef, unlocked: boolean) => {
    unlockAudio();
    if (!unlocked) {
      playSquishPop();
      void impactLight();
      return;
    }
    playStarFly();
    playTouchSparkle(0.75);
    void impactMedium();
    setBouncedId(sticker.id);
    setBurstKey((k) => k + 1);
    window.setTimeout(() => {
      setBouncedId((curr) => (curr === sticker.id ? null : curr));
    }, 520);
  };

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
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(180deg, rgba(255, 251, 235, 0.34) 0%, rgba(254, 243, 199, 0.25) 100%)",
          pointerEvents: "none",
        }}
      />

      <ConfettiBurst triggerKey={burstKey} count={28} originY="34%" />

      <GameTopBar
        title="STIKER"
        stars={stars}
        onBack={() => {
          unlockAudio();
          playSquishPop();
          onBack();
        }}
        onOpenSettings={onOpenSettings}
      />

      <div
        className="hide-scrollbar"
        style={{
          position: "relative",
          zIndex: 8,
          flex: 1,
          overflowY: "auto",
          padding: "6px 16px 28px",
          display: "flex",
          flexDirection: "column",
          gap: 14,
        }}
      >
        {/* Kotak Kado Misteri Hero Card */}
        <div
          style={{
            position: "relative",
            borderRadius: 26,
            backgroundColor: "#FFFFFF",
            border: "4px solid #FDE047",
            boxShadow: "0 7px 0 #CA8A04, 0 14px 26px rgba(120, 53, 15, 0.16)",
            padding: "14px 16px 16px",
            display: "flex",
            flexDirection: "column",
            gap: 12,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <span
                style={{
                  fontFamily: "var(--font-display)",
                  fontWeight: 900,
                  fontSize: 18,
                  color: "#78350F",
                }}
              >
                Buku Stiker Momo
              </span>
              <span
                style={{
                  fontFamily: "var(--font-parent)",
                  fontWeight: 700,
                  fontSize: 12,
                  color: "#92400E",
                }}
              >
                Koleksi: {ownedCount} / {STICKERS.length} Stiker 3D
              </span>
            </div>

            <div
              style={{
                padding: "6px 12px",
                borderRadius: 999,
                backgroundColor: allCollected ? "#FEF3C7" : "#FFFBEB",
                border: "2px solid #FDE047",
                display: "flex",
                alignItems: "center",
                gap: 5,
                flexShrink: 0,
              }}
            >
              {allCollected ? (
                <CrownIcon size={16} color="#D97706" />
              ) : (
                <StarIcon size={15} color="#F59E0B" />
              )}
              <span
                style={{
                  fontFamily: "var(--font-display)",
                  fontWeight: 900,
                  fontSize: 13,
                  color: "#92400E",
                }}
              >
                {progressPercent}%
              </span>
            </div>
          </div>

          <div
            style={{
              width: "100%",
              height: 11,
              borderRadius: 999,
              backgroundColor: "#FEF3C7",
              border: "2px solid #FDE68A",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                width: `${progressPercent}%`,
                height: "100%",
                borderRadius: 999,
                background: "linear-gradient(90deg, #F59E0B 0%, #FB7185 100%)",
                transition: "width 0.35s ease",
              }}
            />
          </div>

          {allCollected ? (
            <motion.button
              whileTap={{ scale: 0.95 }}
              onPointerDown={() => {
                unlockAudio();
                playCelebration();
                speakId("Hore! Kamu hebat sekali!");
                setBurstKey((k) => k + 1);
              }}
              style={{
                position: "relative",
                height: 54,
                borderRadius: 999,
                background: "linear-gradient(180deg, #FBBF24 0%, #D97706 100%)",
                border: "3px solid #FFFFFF",
                boxShadow: "0 5px 0 #92400E",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                overflow: "hidden",
              }}
            >
              <GlossBar insetX={16} top={4} height={9} opacity={0.45} />
              <CrownIcon size={22} color="#FFFFFF" />
              <span
                className="titan-clean"
                style={{
                  fontSize: 16,
                  color: "#FFFFFF",
                  textShadow: "1.5px 0 0 #78350F, -1.5px 0 0 #78350F, 0 2px 0 #78350F",
                }}
              >
                KOLEKSI LENGKAP! JUARA!
              </span>
            </motion.button>
          ) : canOpenGift ? (
            <motion.button
              animate={{ rotate: [0, -2.5, 2.5, -2, 2, 0], scale: [1, 1.03, 1] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
              whileTap={{ scale: 0.92, y: 4 }}
              onPointerDown={handleOpenGift}
              style={{
                position: "relative",
                height: 56,
                borderRadius: 999,
                background: "linear-gradient(180deg, #FB7185 0%, #E11D48 100%)",
                border: "4px solid #FFFFFF",
                boxShadow: "0 6px 0 #9F1239",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 10,
                overflow: "hidden",
              }}
            >
              <GlossBar insetX={18} top={4} height={10} opacity={0.45} />
              <GiftIcon size={22} color="#FFFFFF" />
              <span
                className="titan-clean"
                style={{
                  fontSize: 18,
                  color: "#FFFFFF",
                  textShadow: "1.5px 0 0 #881337, -1.5px 0 0 #881337, 0 2.5px 0 #881337",
                }}
              >
                BUKA KADO (⭐ {STICKER_COST})
              </span>
            </motion.button>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
              <div
                style={{
                  padding: "9px 12px",
                  borderRadius: 16,
                  backgroundColor: "#FFFBEB",
                  border: "2px solid #FDE68A",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 6,
                }}
              >
                <StarIcon size={17} color="#F59E0B" />
                <span
                  style={{
                    fontFamily: "var(--font-parent)",
                    fontWeight: 800,
                    fontSize: 12,
                    color: "#92400E",
                    textAlign: "center",
                  }}
                >
                  Butuh {missingStars} bintang lagi buat buka kado!
                </span>
              </div>

              <motion.button
                whileTap={{ scale: 0.94, y: 3 }}
                onPointerDown={() => {
                  unlockAudio();
                  playSquishPop();
                  void impactLight();
                  onPlayGames();
                }}
                style={{
                  position: "relative",
                  height: 48,
                  borderRadius: 999,
                  background: "linear-gradient(180deg, #38BDF8 0%, #0284C7 100%)",
                  border: "3px solid #FFFFFF",
                  boxShadow: "0 5px 0 #0369A1",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  overflow: "hidden",
                }}
              >
                <GlossBar insetX={16} top={3} height={8} opacity={0.45} />
                <span
                  className="titan-clean"
                  style={{
                    fontSize: 16,
                    color: "#FFFFFF",
                    textShadow: "1.5px 0 0 #0C4A6E, -1.5px 0 0 #0C4A6E, 0 2px 0 #0C4A6E",
                  }}
                >
                  Main Game Yuk!
                </span>
              </motion.button>
            </div>
          )}
        </div>

        {/* 3x4 Sticker Album Grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: 10,
          }}
        >
          {STICKERS.map((sticker) => {
            const isUnlocked = ownedSet.has(sticker.id);
            const isBouncing = bouncedId === sticker.id;

            return (
              <motion.button
                key={sticker.id}
                whileTap={{ scale: 0.92 }}
                animate={isBouncing ? { scale: [1, 1.15, 0.96, 1.04, 1], rotate: [0, -7, 7, 0] } : {}}
                transition={{ duration: 0.46 }}
                onPointerDown={() => handleStickerTap(sticker, isUnlocked)}
                aria-label={isUnlocked ? sticker.name : "Stiker Terkunci"}
                style={{
                  position: "relative",
                  borderRadius: 20,
                  padding: "10px 6px 9px",
                  backgroundColor: isUnlocked ? sticker.bg : "rgba(241, 245, 249, 0.88)",
                  border: isUnlocked ? "3px solid #FFFFFF" : "2.5px dashed #CBD5E1",
                  boxShadow: isUnlocked
                    ? "0 5px 0 rgba(15, 23, 42, 0.14), 0 8px 16px rgba(15, 23, 42, 0.08)"
                    : "none",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 6,
                  minHeight: 118,
                }}
              >
                {isUnlocked ? (
                  <div
                    style={{
                      position: "absolute",
                      top: 6,
                      right: 6,
                      width: 10,
                      height: 10,
                      borderRadius: 999,
                      backgroundColor: sticker.accent,
                      border: "2px solid #FFFFFF",
                    }}
                  />
                ) : (
                  <div
                    style={{
                      position: "absolute",
                      top: 6,
                      right: 6,
                      width: 20,
                      height: 20,
                      borderRadius: 999,
                      backgroundColor: "#E2E8F0",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <LockIcon size={11} color="#64748B" />
                  </div>
                )}

                <img
                  src={sticker.img}
                  alt={isUnlocked ? sticker.name : "Stiker Terkunci"}
                  style={{
                    width: 68,
                    height: 68,
                    objectFit: "contain",
                    filter: isUnlocked
                      ? "drop-shadow(0 4px 6px rgba(15, 23, 42, 0.16))"
                      : "brightness(0.18) opacity(0.22)",
                    pointerEvents: "none",
                  }}
                />

                <span
                  style={{
                    fontFamily: "var(--font-display)",
                    fontWeight: 900,
                    fontSize: 11,
                    lineHeight: "13px",
                    color: isUnlocked ? "#1E293B" : "#64748B",
                    textAlign: "center",
                  }}
                >
                  {isUnlocked ? sticker.name : "?"}
                </span>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Newly Unlocked Sticker Reveal Modal */}
      <AnimatePresence>
        {revealedSticker && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: "absolute",
              inset: 0,
              zIndex: 50,
              backgroundColor: "rgba(30, 27, 75, 0.72)",
              backdropFilter: "blur(4px)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: 24,
            }}
          >
            <motion.div
              initial={{ scale: 0.65, y: 24 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ type: "spring", stiffness: 320, damping: 18 }}
              style={{
                width: "100%",
                maxWidth: 320,
                borderRadius: 30,
                backgroundColor: "#FFFFFF",
                border: "5px solid #FDE047",
                boxShadow: "0 10px 0 #CA8A04, 0 24px 48px rgba(0, 0, 0, 0.32)",
                padding: "22px 20px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 14,
              }}
            >
              <div
                style={{
                  padding: "5px 14px",
                  borderRadius: 999,
                  backgroundColor: revealedSticker.bg,
                  border: `2px solid ${revealedSticker.accent}`,
                  fontFamily: "var(--font-display)",
                  fontWeight: 900,
                  fontSize: 12,
                  color: revealedSticker.accent,
                }}
              >
                STIKER BARU · {revealedSticker.tier.toUpperCase()}
              </div>

              <motion.div
                animate={{ y: [0, -8, 0], rotate: [-3, 3, -3] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
                style={{
                  width: 152,
                  height: 152,
                  borderRadius: 999,
                  backgroundColor: revealedSticker.bg,
                  border: "4px solid #FFFFFF",
                  boxShadow: "0 8px 20px rgba(15, 23, 42, 0.14)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <img
                  src={revealedSticker.img}
                  alt={revealedSticker.name}
                  style={{ width: 122, height: 122, objectFit: "contain" }}
                />
              </motion.div>

              <div
                style={{
                  fontFamily: "var(--font-display)",
                  fontWeight: 900,
                  fontSize: 24,
                  color: "#0F172A",
                  textAlign: "center",
                }}
              >
                {revealedSticker.name}
              </div>

              <motion.button
                whileTap={{ scale: 0.94, y: 3 }}
                onPointerDown={() => {
                  unlockAudio();
                  playSquishPop();
                  void impactLight();
                  setRevealedSticker(null);
                }}
                style={{
                  position: "relative",
                  width: "100%",
                  height: 52,
                  borderRadius: 999,
                  background: "linear-gradient(180deg, #4ADE80 0%, #16A34A 100%)",
                  border: "4px solid #FFFFFF",
                  boxShadow: "0 5px 0 #15803D",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  overflow: "hidden",
                }}
              >
                <GlossBar insetX={18} top={4} height={9} opacity={0.45} />
                <span
                  className="titan-clean"
                  style={{
                    fontSize: 18,
                    color: "#FFFFFF",
                    textShadow: "1.5px 0 0 #14532D, -1.5px 0 0 #14532D, 0 2px 0 #14532D",
                  }}
                >
                  HORE! SIMPAN
                </span>
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
