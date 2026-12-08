import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRightIcon, CrownIcon, GiftIcon, ReplayIcon, StarIcon } from "../components/Icons";
import { ConfettiBurst, GlossBar } from "../components/JuiceEffects";
import { playCelebration, playSquishPop, playStarFly, speakId, unlockAudio } from "../utils/audio";
import { impactLight, notifySuccess } from "../utils/haptics";

interface CelebrationScreenProps {
  completedLevel: number;
  unlockedLevel: number;
  isGrandChampion?: boolean;
  canOpenGift?: boolean;
  bonusStars?: number;
  onOpenStickerBook?: () => void;
  onReplay: () => void;
  onContinue: () => void;
}

export const CelebrationScreen: React.FC<CelebrationScreenProps> = ({
  completedLevel,
  unlockedLevel,
  isGrandChampion = false,
  canOpenGift = false,
  bonusStars,
  onOpenStickerBook,
  onReplay,
  onContinue,
}) => {
  const [burstCount, setBurstCount] = useState(1);
  const shownStars = bonusStars ?? (isGrandChampion ? 10 : 3);

  useEffect(() => {
    playCelebration();
    void notifySuccess();
    speakId("Hore! Kamu hebat sekali!");
  }, []);

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        backgroundImage: 'url("./assets/art/bg-celebration-mint.png")',
        backgroundSize: "cover",
        backgroundPosition: "center",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "22px 22px 26px",
        overflow: "hidden",
      }}
    >
      <ConfettiBurst triggerKey={burstCount} count={30} originY="38%" />

      {/* 3 Puffy 3D Golden Stars Arc */}
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "center", gap: 10, paddingTop: 10, zIndex: 10 }}>
        <motion.div
          initial={{ scale: 0, rotate: -40 }}
          animate={{ scale: 1, rotate: -14 }}
          transition={{ delay: 0.1, type: "spring", stiffness: 320, damping: 14 }}
        >
          <StarIcon size={64} color="#FACC15" strokeColor="#FFFFFF" />
        </motion.div>
        <motion.div
          initial={{ scale: 0, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          transition={{ delay: 0.24, type: "spring", stiffness: 320, damping: 13 }}
        >
          <StarIcon size={88} color="#FDE047" strokeColor="#FFFFFF" />
        </motion.div>
        <motion.div
          initial={{ scale: 0, rotate: 40 }}
          animate={{ scale: 1, rotate: 14 }}
          transition={{ delay: 0.36, type: "spring", stiffness: 320, damping: 14 }}
        >
          <StarIcon size={64} color="#FACC15" strokeColor="#FFFFFF" />
        </motion.div>
      </div>

      {/* Titan One Title */}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4, zIndex: 10 }}>
        {isGrandChampion && (
          <motion.div
            initial={{ scale: 0, y: -12 }}
            animate={{ scale: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 320, damping: 14 }}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              padding: "4px 14px",
              borderRadius: 999,
              backgroundColor: "#FEF3C7",
              border: "2.5px solid #FFFFFF",
              boxShadow: "0 3px 0 #B45309",
            }}
          >
            <CrownIcon size={16} color="#D97706" />
            <span style={{ fontFamily: "var(--font-display)", fontWeight: 900, fontSize: 11, color: "#92400E" }}>
              MAHKOTA KERAJAAN MOMO
            </span>
          </motion.div>
        )}

        <motion.div
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 340, damping: 16 }}
          className="titan-clean"
          style={{
            fontSize: isGrandChampion ? 38 : 44,
            lineHeight: isGrandChampion ? "40px" : "46px",
            color: "#FFE14D",
            textAlign: "center",
            textShadow:
              "3px 0 0 #064E3B, -3px 0 0 #064E3B, 0 3px 0 #064E3B, 0 -3px 0 #064E3B, 2px 2px 0 #064E3B, -2px 2px 0 #064E3B, 2px -2px 0 #064E3B, -2px -2px 0 #064E3B, 0 7px 0 #064E3B",
          }}
        >
          {isGrandChampion ? "JUARA MOMO!" : "HEBAT!"}
        </motion.div>
        <div
          style={{
            fontFamily: "var(--font-display)",
            fontWeight: 900,
            fontSize: 18,
            color: "#064E3B",
          }}
        >
          {isGrandChampion ? "Semua 10 Level Selesai!" : `Level ${completedLevel} Selesai!`}
        </div>
      </div>

      {/* Leaping Party-Hat Momo (or 4-Mascot Cheer Cluster for Grand Champion) */}
      <motion.button
        whileTap={{ scale: 0.92 }}
        animate={{ y: [0, -10, 0] }}
        transition={{ duration: 1.7, repeat: Infinity, ease: "easeInOut" }}
        onPointerDown={() => {
          unlockAudio();
          playStarFly();
          setBurstCount((c) => c + 1);
        }}
        style={{
          position: "relative",
          width: isGrandChampion ? 276 : 224,
          height: isGrandChampion ? 204 : 224,
          borderRadius: 999,
          backgroundColor: "rgba(255, 255, 255, 0.56)",
          border: "4px solid rgba(255, 255, 255, 0.88)",
          boxShadow: "0 16px 32px rgba(6, 78, 59, 0.16)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 10,
        }}
      >
        {isGrandChampion ? (
          <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "center", gap: 2 }}>
            <img src="./assets/art/koko-island-main.png" alt="Koko" style={{ width: 64, height: 64, objectFit: "contain" }} />
            <img src="./assets/art/momo-celebrate-win.png" alt="Momo Juara" style={{ width: 122, height: 122, objectFit: "contain" }} />
            <img src="./assets/art/piko-island-tebak.png" alt="Piko" style={{ width: 64, height: 64, objectFit: "contain" }} />
            <img src="./assets/art/lulu-island-mewarnai.png" alt="Lulu" style={{ width: 58, height: 58, objectFit: "contain", marginLeft: -8 }} />
          </div>
        ) : (
          <img
            src="./assets/art/momo-celebrate-win.png"
            alt="Momo Menang"
            style={{ width: 190, height: 190, objectFit: "contain" }}
          />
        )}
      </motion.button>

      {/* Kumi-Style 3-Stat Card */}
      <div
        style={{
          width: "100%",
          padding: "14px 16px",
          borderRadius: 26,
          backgroundColor: "#FFFFFF",
          border: "4px solid #D1FAE5",
          boxShadow: "0 6px 0 #059669",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          zIndex: 10,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4, flex: 1 }}>
          <div style={{ width: 38, height: 38, borderRadius: 999, backgroundColor: "#FEF3C7", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <StarIcon size={20} color="#F59E0B" />
          </div>
          <span style={{ fontFamily: "var(--font-display)", fontWeight: 900, fontSize: 16, color: "#064E3B" }}>
            +{shownStars}
          </span>
          <span style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: 11, color: "#64748B" }}>Bintang</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4, flex: 1 }}>
          <div style={{ width: 38, height: 38, borderRadius: 999, backgroundColor: "#DBEAFE", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <StarIcon size={20} color="#2563EB" />
          </div>
          <span style={{ fontFamily: "var(--font-display)", fontWeight: 900, fontSize: 16, color: "#064E3B" }}>
            {isGrandChampion ? 500 : 150}
          </span>
          <span style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: 11, color: "#64748B" }}>Skor</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4, flex: 1 }}>
          <div style={{ width: 38, height: 38, borderRadius: 999, backgroundColor: "#FCE7F3", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="#EC4899">
              <path d="M5 16L3 5l5.5 5L12 4l3.5 6L21 5l-2 11H5z" />
            </svg>
          </div>
          <span style={{ fontFamily: "var(--font-display)", fontWeight: 900, fontSize: 16, color: "#064E3B" }}>
            {isGrandChampion ? "Juara 👑" : `Level ${unlockedLevel}`}
          </span>
          <span style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: 11, color: "#64748B" }}>
            {isGrandChampion ? "Mahkota" : "Terbuka"}
          </span>
        </div>
      </div>

      {canOpenGift && onOpenStickerBook && (
        <motion.button
          animate={{ scale: [1, 1.03, 1] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
          whileTap={{ scale: 0.93, y: 3 }}
          onPointerDown={() => {
            unlockAudio();
            playSquishPop();
            void impactLight();
            onOpenStickerBook();
          }}
          style={{
            position: "relative",
            width: "100%",
            height: 48,
            borderRadius: 999,
            background: "linear-gradient(180deg, #FB7185 0%, #E11D48 100%)",
            border: "3px solid #FFFFFF",
            boxShadow: "0 5px 0 #9F1239",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            zIndex: 10,
            overflow: "hidden",
          }}
        >
          <GlossBar insetX={18} top={3} height={8} opacity={0.45} />
          <GiftIcon size={18} color="#FFFFFF" />
          <span
            className="titan-clean"
            style={{
              fontSize: 16,
              color: "#FFFFFF",
              textShadow: "1.5px 0 0 #881337, -1.5px 0 0 #881337, 0 2px 0 #881337",
            }}
          >
            BUKA KADO STIKER!
          </span>
        </motion.button>
      )}

      {/* Sugar-Block Glossy ULANG & LANJUT Actions */}
      <div style={{ width: "100%", display: "flex", alignItems: "center", gap: 12, zIndex: 10 }}>
        <motion.button
          whileTap={{ scale: 0.9, y: 4 }}
          onPointerDown={() => {
            unlockAudio();
            playSquishPop();
            void impactLight();
            onReplay();
          }}
          style={{
            position: "relative",
            width: 116,
            height: 58,
            borderRadius: 999,
            background: "linear-gradient(180deg, #F59E0B 0%, #D97706 100%)",
            border: "4px solid #FFFFFF",
            boxShadow: "0 6px 0 #92400E",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 6,
            overflow: "hidden",
            flexShrink: 0,
          }}
        >
          <GlossBar insetX={14} top={4} height={9} opacity={0.45} />
          <ReplayIcon size={20} color="#FFFFFF" />
          <span
            className="titan-clean"
            style={{
              fontSize: 16,
              color: "#FFFFFF",
              textShadow: "1.5px 0 0 #78350F, -1.5px 0 0 #78350F, 0 1.5px 0 #78350F, 0 -1.5px 0 #78350F, 0 2.5px 0 #78350F",
              position: "relative",
            }}
          >
            ULANG
          </span>
        </motion.button>

        <motion.button
          whileTap={{ scale: 0.92, y: 4 }}
          onPointerDown={() => {
            unlockAudio();
            playSquishPop();
            void impactLight();
            onContinue();
          }}
          style={{
            position: "relative",
            flex: 1,
            height: 58,
            borderRadius: 999,
            background: "linear-gradient(180deg, #38BDF8 0%, #0284C7 100%)",
            border: "4px solid #FFFFFF",
            boxShadow: "0 6px 0 #0369A1",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            overflow: "hidden",
          }}
        >
          <GlossBar insetX={18} top={4} height={10} opacity={0.45} />
          <span className="titan-clean" style={{ fontSize: 22, color: "#FFFFFF", textShadow: "0 3px 0 #0369A1", position: "relative" }}>
            LANJUT
          </span>
          <ArrowRightIcon size={22} color="#FFFFFF" />
        </motion.button>
      </div>
    </div>
  );
};
