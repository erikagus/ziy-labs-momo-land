import React from "react";
import { motion } from "framer-motion";
import { SoundOnIcon } from "./Icons";
import { playSquishPop, unlockAudio } from "../utils/audio";
import { impactLight } from "../utils/haptics";

export type BannerTheme = "cream" | "lavender" | "rose" | "sky" | "blue" | "emerald";

interface GamePromptBannerProps {
  text: string;
  theme?: BannerTheme;
  badgeText?: string;
  onSpeak?: () => void;
}

const THEME_STYLES: Record<
  BannerTheme,
  { bg: string; border: string; lip: string; text: string; speakerGrad: string; speakerLip: string }
> = {
  lavender: {
    bg: "linear-gradient(180deg, #F5F3FF 0%, #DDD6FE 100%)",
    border: "#FFFFFF",
    lip: "#4C1D95",
    text: "#5B21B6",
    speakerGrad: "linear-gradient(180deg, #A855F7 0%, #7E22CE 100%)",
    speakerLip: "#4C1D95",
  },
  rose: {
    bg: "linear-gradient(180deg, #FFF1F2 0%, #FECDD3 100%)",
    border: "#FFFFFF",
    lip: "#881337",
    text: "#9F1239",
    speakerGrad: "linear-gradient(180deg, #FB7185 0%, #E11D48 100%)",
    speakerLip: "#881337",
  },
  sky: {
    bg: "linear-gradient(180deg, #EFF6FF 0%, #BFDBFE 100%)",
    border: "#FFFFFF",
    lip: "#1E3A8A",
    text: "#1E3A8A",
    speakerGrad: "linear-gradient(180deg, #38BDF8 0%, #0284C7 100%)",
    speakerLip: "#1E3A8A",
  },
  cream: {
    bg: "linear-gradient(180deg, #FEF3C7 0%, #FDE68A 100%)",
    border: "#FFFFFF",
    lip: "#047857",
    text: "#065F46",
    speakerGrad: "linear-gradient(180deg, #22C55E 0%, #15803D 100%)",
    speakerLip: "#14532D",
  },
  blue: {
    bg: "linear-gradient(180deg, #3B82F6 0%, #1D4ED8 100%)",
    border: "#FFFFFF",
    lip: "#1E3A8A",
    text: "#FFFFFF",
    speakerGrad: "linear-gradient(180deg, #60A5FA 0%, #2563EB 100%)",
    speakerLip: "#1E3A8A",
  },
  emerald: {
    bg: "linear-gradient(180deg, #ECFDF5 0%, #A7F3D0 100%)",
    border: "#FFFFFF",
    lip: "#065F46",
    text: "#065F46",
    speakerGrad: "linear-gradient(180deg, #34D399 0%, #059669 100%)",
    speakerLip: "#064E3B",
  },
};

export const GamePromptBanner: React.FC<GamePromptBannerProps> = ({
  text,
  theme = "lavender",
  badgeText,
  onSpeak,
}) => {
  const palette = THEME_STYLES[theme];

  return (
    <div style={{ padding: "4px 20px 10px", width: "100%", zIndex: 15 }}>
      <motion.div
        key={text}
        initial={{ scale: 0.92, y: -6 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 380, damping: 20 }}
        style={{
          width: "100%",
          minHeight: 64,
          padding: "10px 16px",
          borderRadius: 999,
          background: palette.bg,
          border: `4px solid ${palette.border}`,
          boxShadow: `0 6px 0 ${palette.lip}, 0 12px 22px rgba(18, 21, 31, 0.16)`,
          display: "flex",
          alignItems: "center",
          justifyContent: badgeText ? "space-between" : "center",
          gap: 12,
        }}
      >
        {onSpeak && (
          <motion.button
            whileTap={{ scale: 0.86, y: 2 }}
            aria-label="Ulangi Suara"
            onPointerDown={() => {
              unlockAudio();
              playSquishPop();
              void impactLight();
              onSpeak();
            }}
            style={{
              width: 40,
              height: 40,
              borderRadius: 999,
              background: palette.speakerGrad,
              border: "3px solid #FFFFFF",
              boxShadow: `0 3px 0 ${palette.speakerLip}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <SoundOnIcon size={19} color="#FFFFFF" />
          </motion.button>
        )}

        <div
          className="titan-clean"
          style={{
            fontSize: 20,
            color: palette.text,
            lineHeight: "24px",
            textAlign: "center",
            textShadow: theme === "blue" ? "0 2px 0 #1E3A8A" : "none",
          }}
        >
          {text}
        </div>

        {badgeText && (
          <div
            style={{
              padding: "4px 12px",
              borderRadius: 999,
              backgroundColor: "#FFFFFF",
              fontFamily: "var(--font-display)",
              fontWeight: 900,
              fontSize: 13,
              color: "#1D4ED8",
              flexShrink: 0,
            }}
          >
            {badgeText}
          </div>
        )}
      </motion.div>
    </div>
  );
};
