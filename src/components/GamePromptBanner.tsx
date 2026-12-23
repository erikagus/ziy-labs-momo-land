import React from "react";
import { motion } from "framer-motion";
import { CandyGlint, ToyIconButton, ToyVariant } from "./GameUI";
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
  { bg: string; lip: string; text: string; speakerVariant: ToyVariant }
> = {
  lavender: {
    bg: "linear-gradient(180deg, #FFFFFF 0%, #EDE9FE 100%)",
    lip: "#C4B5FD",
    text: "#4C1D95",
    speakerVariant: "purple",
  },
  rose: {
    bg: "linear-gradient(180deg, #FFFFFF 0%, #FFE4E6 100%)",
    lip: "#FDA4AF",
    text: "#9F1239",
    speakerVariant: "coral",
  },
  sky: {
    bg: "linear-gradient(180deg, #FFFFFF 0%, #E0F2FE 100%)",
    lip: "#7DD3FC",
    text: "#0C4A6E",
    speakerVariant: "cyan",
  },
  cream: {
    bg: "linear-gradient(180deg, #FFFBEB 0%, #FEF3C7 100%)",
    lip: "#FCD34D",
    text: "#065F46",
    speakerVariant: "green",
  },
  blue: {
    bg: "linear-gradient(180deg, #3B82F6 0%, #1D4ED8 100%)",
    lip: "#1E3A8A",
    text: "#FFFFFF",
    speakerVariant: "cyan",
  },
  emerald: {
    bg: "linear-gradient(180deg, #FFFFFF 0%, #D1FAE5 100%)",
    lip: "#6EE7B7",
    text: "#065F46",
    speakerVariant: "green",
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
    <div style={{ padding: "4px 18px 10px", width: "100%", zIndex: 15 }}>
      <motion.div
        key={text}
        initial={{ scale: 0.92, y: -6 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 420, damping: 20 }}
        style={{
          position: "relative",
          width: "100%",
          minHeight: 62,
          borderRadius: 999,
          backgroundColor: palette.lip,
          border: "3px solid #0F1F4B",
          paddingBottom: 5,
          boxShadow: "0 6px 14px rgba(15, 31, 75, 0.2)",
          display: "flex",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "relative",
            flex: 1,
            padding: "8px 14px",
            borderRadius: 999,
            background: palette.bg,
            boxShadow: "inset 0 2.5px 0 rgba(255,255,255,0.85)",
            display: "flex",
            alignItems: "center",
            justifyContent: badgeText ? "space-between" : "center",
            gap: 10,
            overflow: "hidden",
          }}
        >
          <CandyGlint top={4} left={22} width={22} height={5} />

          {onSpeak && (
            <ToyIconButton
              variant={palette.speakerVariant}
              size={44}
              aria-label="Ulangi Suara"
              onPointerDown={() => {
                unlockAudio();
                playSquishPop();
                void impactLight();
                onSpeak();
              }}
            >
              <SoundOnIcon size={19} color="#FFFFFF" />
            </ToyIconButton>
          )}

          <div
            role="status"
            aria-live="polite"
            aria-atomic="true"
            className="titan-clean"
            style={{
              fontSize: 19,
              color: palette.text,
              lineHeight: "22px",
              textAlign: "center",
              textShadow: theme === "blue" ? "0 2px 0 #0F1F4B" : "none",
              position: "relative",
              flex: badgeText ? 1 : undefined,
            }}
          >
            {text}
          </div>

          {badgeText && (
            <div
              style={{
                padding: "4px 11px",
                borderRadius: 999,
                backgroundColor: "#132252",
                border: "2px solid #0F1F4B",
                fontFamily: "var(--font-display)",
                fontWeight: 900,
                fontSize: 12,
                color: "#FDE047",
                flexShrink: 0,
              }}
            >
              {badgeText}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};
