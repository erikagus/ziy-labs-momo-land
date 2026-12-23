import React from "react";
import { motion } from "framer-motion";
import { isActivationKey } from "../utils/a11y";
import { ToyIconButton } from "./GameUI";
import { StarIcon } from "./Icons";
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
  titleShadow = "#0F1F4B",
  leftBadge,
  onBack,
  onOpenSettings,
}) => {
  return (
    <div
      style={{
        position: "relative",
        zIndex: 25,
        width: "100%",
        padding: "12px 16px 8px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", minWidth: 44 }}>
        {onBack ? (
          <ToyIconButton
            variant="blue"
            size={44}
            aria-label="Kembali"
            onPointerDown={() => {
              unlockAudio();
              playSquishPop();
              void impactLight();
              onBack();
            }}
          >
            <svg
              aria-hidden="true"
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M15 18L9 12L15 6" />
            </svg>
          </ToyIconButton>
        ) : (
          leftBadge ?? null
        )}
      </div>

      {title && (
        <h1
          className="titan-clean"
          style={{
            margin: 0,
            fontSize: 21,
            color: titleColor,
            textAlign: "center",
            textShadow: `2px 0 0 ${titleShadow}, -2px 0 0 ${titleShadow}, 0 2px 0 ${titleShadow}, 0 -2px 0 ${titleShadow}, 1.5px 1.5px 0 ${titleShadow}, -1.5px 1.5px 0 ${titleShadow}, 1.5px -1.5px 0 ${titleShadow}, -1.5px -1.5px 0 ${titleShadow}, 0 4px 0 #0F1F4B`,
          }}
        >
          {title}
        </h1>
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <motion.button
          type="button"
          key={stars}
          initial={{ scale: 1.24 }}
          animate={{ scale: 1 }}
          whileTap={{ scaleX: 1.07, scaleY: 0.9, y: 2 }}
          transition={{ type: "spring", stiffness: 520, damping: 18 }}
          onPointerDown={() => {
            unlockAudio();
            playStarFly();
            void impactLight();
          }}
          onKeyDown={(e) => {
            if (isActivationKey(e.key)) {
              e.preventDefault();
              unlockAudio();
              playStarFly();
              void impactLight();
            }
          }}
          aria-label={`Jumlah Bintang ${stars}`}
          style={{
            position: "relative",
            height: 44,
            minHeight: 44,
            padding: "0 14px 0 10px",
            borderRadius: 999,
            background: "linear-gradient(180deg, #1E3A8A 0%, #132252 100%)",
            border: "2.8px solid #0F1F4B",
            boxShadow: "inset 0 2px 0 rgba(255,255,255,0.22), 0 3.5px 0 #0F1F4B, 0 6px 12px rgba(15,31,75,0.2)",
            display: "flex",
            alignItems: "center",
            gap: 6,
          }}
        >
          <StarIcon size={21} color="#FDE047" strokeColor="#92400E" />
          <span
            style={{
              fontFamily: "var(--font-display)",
              fontSize: 16,
              fontWeight: 900,
              color: "#FFFFFF",
              lineHeight: 1,
              textShadow: "0 1.5px 0 #0F1F4B",
            }}
          >
            {stars}
          </span>
        </motion.button>

        <ToyIconButton
          variant="blue"
          size={44}
          aria-label="Pengaturan Orang Tua"
          onPointerDown={() => {
            unlockAudio();
            playSquishPop();
            void impactLight();
            onOpenSettings();
          }}
        >
          <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="#FFFFFF">
            <path d="M19.14 12.94c.04-.31.06-.63.06-.94s-.02-.63-.06-.94l2.03-1.58a.5.5 0 0 0 .12-.64l-1.92-3.32a.5.5 0 0 0-.6-.22l-2.39.96a7.1 7.1 0 0 0-1.63-.94l-.36-2.54a.48.48 0 0 0-.48-.41h-3.84a.48.48 0 0 0-.48.41l-.36 2.54c-.59.24-1.13.56-1.63.94l-2.39-.96a.5.5 0 0 0-.6.22L2.71 8.84a.5.5 0 0 0 .12.64l2.03 1.58c-.04.31-.06.63-.06.94s.02.63.06.94l-2.03 1.58a.5.5 0 0 0-.12.64l1.92 3.32a.5.5 0 0 0 .6.22l2.39-.96c.5.38 1.04.7 1.63.94l.36 2.54c.05.24.25.41.48.41h3.84c.24 0 .44-.17.48-.41l.36-2.54c.59-.24 1.13-.56 1.63-.94l2.39.96a.5.5 0 0 0 .6-.22l1.92-3.32a.5.5 0 0 0-.12-.64l-2.03-1.58ZM12 15.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7Z" />
          </svg>
        </ToyIconButton>
      </div>
    </div>
  );
};
