import React from "react";
import { motion } from "framer-motion";
import { StarIcon } from "./Icons";
import { GlossBar } from "./JuiceEffects";
import { playSquishPop, playStarFly, unlockAudio } from "../utils/audio";
import { impactLight } from "../utils/haptics";

interface GameTopBarProps {
  stars: number;
  title?: string;
  titleColor?: string;
  titleShadow?: string;
  leftBadge?: React.ReactNode;
  onBack?: () => void;
  onOpenSettings: () => void;
}

export const GameTopBar: React.FC<GameTopBarProps> = ({
  stars,
  title,
  titleColor = "#FFFFFF",
  titleShadow = "#1E1B4B",
  leftBadge,
  onBack,
  onOpenSettings,
}) => {
  const glossyBlueCircle: React.CSSProperties = {
    position: "relative",
    width: 44,
    height: 44,
    borderRadius: 999,
    background: "linear-gradient(180deg, #60A5FA 0%, #2563EB 100%)",
    border: "3px solid #FFFFFF",
    boxShadow: "0 4px 0 #1D4ED8, 0 8px 14px rgba(18, 21, 31, 0.2)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    flexShrink: 0,
  };

  return (
    <div
      style={{
        position: "relative",
        zIndex: 25,
        width: "100%",
        padding: "14px 16px 8px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", minWidth: 44 }}>
        {onBack ? (
          <motion.button
            whileTap={{ scale: 0.88, y: 3 }}
            aria-label="Kembali"
            onPointerDown={() => {
              unlockAudio();
              playSquishPop();
              void impactLight();
              onBack();
            }}
            style={glossyBlueCircle}
          >
            <GlossBar insetX={8} top={3} height={8} opacity={0.45} />
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ position: "relative" }}
            >
              <path d="M15 18L9 12L15 6" />
            </svg>
          </motion.button>
        ) : (
          leftBadge ?? null
        )}
      </div>

      {title && (
        <div
          className="titan-clean"
          style={{
            fontSize: 21,
            color: titleColor,
            textAlign: "center",
            textShadow: `2px 0 0 ${titleShadow}, -2px 0 0 ${titleShadow}, 0 2px 0 ${titleShadow}, 0 -2px 0 ${titleShadow}, 1.5px 1.5px 0 ${titleShadow}, -1.5px 1.5px 0 ${titleShadow}, 1.5px -1.5px 0 ${titleShadow}, -1.5px -1.5px 0 ${titleShadow}, 0 4px 0 #1E1B4B`,
          }}
        >
          {title}
        </div>
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <motion.button
          key={stars}
          initial={{ scale: 1.24 }}
          animate={{ scale: 1 }}
          whileTap={{ scale: 0.92 }}
          transition={{ type: "spring", stiffness: 420, damping: 16 }}
          onPointerDown={() => {
            unlockAudio();
            playStarFly();
            void impactLight();
          }}
          aria-label={`Jumlah Bintang ${stars}`}
          style={{
            height: 38,
            padding: "0 13px 0 8px",
            borderRadius: 999,
            backgroundColor: "#FFFFFF",
            border: "3px solid #38BDF8",
            boxShadow: "0 4px 0 #0284C7, 0 6px 12px rgba(18, 21, 31, 0.14)",
            display: "flex",
            alignItems: "center",
            gap: 6,
          }}
        >
          <StarIcon size={21} color="#FACC15" strokeColor="#EA580C" />
          <span
            style={{
              fontFamily: "var(--font-display)",
              fontSize: 16,
              fontWeight: 900,
              color: "#0369A1",
              lineHeight: 1,
            }}
          >
            {stars}
          </span>
        </motion.button>

        <motion.button
          whileTap={{ scale: 0.88, y: 3 }}
          aria-label="Pengaturan Orang Tua"
          onPointerDown={() => {
            unlockAudio();
            playSquishPop();
            void impactLight();
            onOpenSettings();
          }}
          style={glossyBlueCircle}
        >
          <GlossBar insetX={8} top={3} height={8} opacity={0.45} />
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="#FFFFFF"
            style={{ position: "relative" }}
          >
            <path d="M19.14 12.94c.04-.31.06-.63.06-.94s-.02-.63-.06-.94l2.03-1.58a.5.5 0 0 0 .12-.64l-1.92-3.32a.5.5 0 0 0-.6-.22l-2.39.96a7.1 7.1 0 0 0-1.63-.94l-.36-2.54a.48.48 0 0 0-.48-.41h-3.84a.48.48 0 0 0-.48.41l-.36 2.54c-.59.24-1.13.56-1.63.94l-2.39-.96a.5.5 0 0 0-.6.22L2.71 8.84a.5.5 0 0 0 .12.64l2.03 1.58c-.04.31-.06.63-.06.94s.02.63.06.94l-2.03 1.58a.5.5 0 0 0-.12.64l1.92 3.32a.5.5 0 0 0 .6.22l2.39-.96c.5.38 1.04.7 1.63.94l.36 2.54c.05.24.25.41.48.41h3.84c.24 0 .44-.17.48-.41l.36-2.54c.59-.24 1.13-.56 1.63-.94l2.39.96a.5.5 0 0 0 .6-.22l1.92-3.32a.5.5 0 0 0-.12-.64l-2.03-1.58ZM12 15.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7Z" />
          </svg>
        </motion.button>
      </div>
    </div>
  );
};
