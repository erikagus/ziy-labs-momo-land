import React from "react";
import { motion } from "framer-motion";
import { isActivationKey } from "../utils/a11y";
import { StarIcon } from "./Icons";

export type ToyVariant =
  | "green"
  | "cyan"
  | "gold"
  | "coral"
  | "purple"
  | "blue"
  | "wood"
  | "disabled";

export interface ToyPalette {
  face: string;
  lip: string;
  rimTop: string;
  bounceBottom: string;
  ink: string;
  textShadow: string;
}

export const TOY_PALETTES: Record<ToyVariant, ToyPalette> = {
  green: {
    face: "linear-gradient(180deg, #86F85E 0%, #31D43E 52%, #18B430 100%)",
    lip: "#0F7A21",
    rimTop: "rgba(255,255,255,0.68)",
    bounceBottom: "rgba(187,247,208,0.45)",
    ink: "#0F1F4B",
    textShadow:
      "1.6px 0 0 #0F1F4B, -1.6px 0 0 #0F1F4B, 0 1.6px 0 #0F1F4B, 0 -1.6px 0 #0F1F4B, 0 2.6px 0 #0F1F4B",
  },
  cyan: {
    face: "linear-gradient(180deg, #5CE1FF 0%, #1DB4FF 52%, #008AE6 100%)",
    lip: "#005AA6",
    rimTop: "rgba(255,255,255,0.7)",
    bounceBottom: "rgba(186,230,253,0.48)",
    ink: "#0F1F4B",
    textShadow:
      "1.6px 0 0 #0F1F4B, -1.6px 0 0 #0F1F4B, 0 1.6px 0 #0F1F4B, 0 -1.6px 0 #0F1F4B, 0 2.6px 0 #0F1F4B",
  },
  blue: {
    face: "linear-gradient(180deg, #60A5FA 0%, #2B7BFF 52%, #1A56DB 100%)",
    lip: "#113794",
    rimTop: "rgba(255,255,255,0.65)",
    bounceBottom: "rgba(191,219,254,0.45)",
    ink: "#0F1F4B",
    textShadow:
      "1.6px 0 0 #0F1F4B, -1.6px 0 0 #0F1F4B, 0 1.6px 0 #0F1F4B, 0 -1.6px 0 #0F1F4B, 0 2.6px 0 #0F1F4B",
  },
  gold: {
    face: "linear-gradient(180deg, #FFF066 0%, #FFC928 52%, #F59E0B 100%)",
    lip: "#B45309",
    rimTop: "rgba(255,255,255,0.78)",
    bounceBottom: "rgba(254,240,138,0.52)",
    ink: "#0F1F4B",
    textShadow:
      "1.6px 0 0 #0F1F4B, -1.6px 0 0 #0F1F4B, 0 1.6px 0 #0F1F4B, 0 -1.6px 0 #0F1F4B, 0 2.6px 0 #0F1F4B",
  },
  coral: {
    face: "linear-gradient(180deg, #FF8FA3 0%, #FF4D6D 52%, #E11D48 100%)",
    lip: "#9F1239",
    rimTop: "rgba(255,255,255,0.65)",
    bounceBottom: "rgba(254,205,211,0.46)",
    ink: "#0F1F4B",
    textShadow:
      "1.6px 0 0 #0F1F4B, -1.6px 0 0 #0F1F4B, 0 1.6px 0 #0F1F4B, 0 -1.6px 0 #0F1F4B, 0 2.6px 0 #0F1F4B",
  },
  purple: {
    face: "linear-gradient(180deg, #D89BFF 0%, #A855F7 52%, #7E22CE 100%)",
    lip: "#4C1D95",
    rimTop: "rgba(255,255,255,0.65)",
    bounceBottom: "rgba(233,213,255,0.46)",
    ink: "#0F1F4B",
    textShadow:
      "1.6px 0 0 #0F1F4B, -1.6px 0 0 #0F1F4B, 0 1.6px 0 #0F1F4B, 0 -1.6px 0 #0F1F4B, 0 2.6px 0 #0F1F4B",
  },
  wood: {
    face: "linear-gradient(180deg, #F0A65B 0%, #D97E32 55%, #B85D19 100%)",
    lip: "#7A370D",
    rimTop: "rgba(255,244,224,0.68)",
    bounceBottom: "rgba(253,186,116,0.38)",
    ink: "#4A2108",
    textShadow:
      "1.5px 0 0 #4A2108, -1.5px 0 0 #4A2108, 0 1.5px 0 #4A2108, 0 -1.5px 0 #4A2108, 0 2.4px 0 #4A2108",
  },
  disabled: {
    face: "linear-gradient(180deg, #CBD5E1 0%, #94A3B8 55%, #64748B 100%)",
    lip: "#475569",
    rimTop: "rgba(255,255,255,0.5)",
    bounceBottom: "rgba(226,232,240,0.28)",
    ink: "#1E293B",
    textShadow: "0 2px 0 #334155",
  },
};

/** Glossy candy-toy top-left specular oval pill + sparkle dot. */
export const CandyGlint: React.FC<{ top?: number; left?: number; width?: number; height?: number }> = ({
  top = 5,
  left = 10,
  width = 18,
  height = 6,
}) => (
  <div style={{ position: "absolute", top, left, pointerEvents: "none", display: "flex", alignItems: "center", gap: 4 }}>
    <div
      style={{
        width,
        height,
        borderRadius: 999,
        backgroundColor: "rgba(255,255,255,0.62)",
        transform: "rotate(-6deg)",
      }}
    />
    <div
      style={{
        width: Math.max(4, height - 1),
        height: Math.max(4, height - 1),
        borderRadius: 999,
        backgroundColor: "rgba(255,255,255,0.54)",
      }}
    />
  </div>
);

interface ToyButtonProps {
  variant?: ToyVariant;
  size?: "sm" | "md" | "lg";
  sheen?: boolean;
  fullWidth?: boolean;
  disabled?: boolean;
  pulse?: boolean;
  onPointerDown?: (e: React.PointerEvent<HTMLButtonElement>) => void;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  "aria-label"?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}

const SIZE_METRICS = {
  sm: { minH: 36, radius: 14, lip: 4, border: 2.5, px: 12, fontSize: 12 },
  md: { minH: 48, radius: 18, lip: 5, border: 2.8, px: 18, fontSize: 16 },
  lg: { minH: 58, radius: 22, lip: 6, border: 3, px: 22, fontSize: 20 },
};

/** Chunky cartoon-toy 3D button: dark ink outline, inner 3D lip, candy glint, and squash-and-stretch press. */
export const ToyButton: React.FC<ToyButtonProps> = ({
  variant = "green",
  size = "md",
  sheen = false,
  fullWidth = false,
  disabled = false,
  pulse = false,
  onPointerDown,
  onClick,
  "aria-label": ariaLabel,
  style,
  children,
}) => {
  const palette = TOY_PALETTES[disabled ? "disabled" : variant];
  const m = SIZE_METRICS[size];

  return (
    <motion.button
      type="button"
      disabled={disabled}
      aria-label={ariaLabel}
      whileTap={disabled ? undefined : { scaleX: 1.045, scaleY: 0.91, y: 3 }}
      animate={pulse && !disabled ? { scale: [1, 1.028, 1] } : undefined}
      transition={
        pulse && !disabled
          ? { scale: { duration: 2.0, repeat: Infinity, ease: "easeInOut" } }
          : { type: "spring", stiffness: 540, damping: 18 }
      }
      onPointerDown={disabled ? undefined : onPointerDown}
      onClick={disabled ? undefined : onClick}
      onKeyDown={
        disabled || !onPointerDown || onClick
          ? undefined
          : (e) => {
              if (isActivationKey(e.key)) {
                e.preventDefault();
                onPointerDown(e as unknown as React.PointerEvent<HTMLButtonElement>);
              }
            }
      }
      style={{
        position: "relative",
        width: fullWidth ? "100%" : undefined,
        minHeight: m.minH,
        borderRadius: m.radius,
        backgroundColor: palette.lip,
        border: `${m.border}px solid ${palette.ink}`,
        padding: 0,
        paddingBottom: m.lip,
        boxShadow: "0 5px 12px rgba(15,31,75,0.24)",
        cursor: disabled ? "not-allowed" : "pointer",
        display: "flex",
        alignItems: "stretch",
        justifyContent: "stretch",
        overflow: "hidden",
        ...style,
      }}
    >
      <div
        style={{
          position: "relative",
          flex: 1,
          borderRadius: Math.max(8, m.radius - m.border - 1),
          background: palette.face,
          boxShadow: `inset 0 2.5px 0 ${palette.rimTop}, inset 0 -3px 0 ${palette.bounceBottom}`,
          padding: `0 ${m.px}px`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          overflow: "hidden",
          fontFamily: "var(--font-titan)",
          fontSize: m.fontSize,
          color: "#FFFFFF",
          textShadow: palette.textShadow,
          letterSpacing: "0.025em",
        }}
      >
        <CandyGlint
          top={4}
          left={10}
          width={size === "lg" ? 26 : size === "md" ? 18 : 12}
          height={size === "lg" ? 6 : 5}
        />
        {sheen && !disabled && <div className="toy-sheen-bar" />}
        <div
          style={{
            position: "relative",
            zIndex: 2,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
          }}
        >
          {children}
        </div>
      </div>
    </motion.button>
  );
};

interface ToyIconButtonProps {
  variant?: ToyVariant;
  size?: number;
  onPointerDown?: (e: React.PointerEvent<HTMLButtonElement>) => void;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  "aria-label": string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}

/** Circular chunky cartoon-toy icon button (Back, Settings, Speaker, Close). */
export const ToyIconButton: React.FC<ToyIconButtonProps> = ({
  variant = "blue",
  size = 44,
  onPointerDown,
  onClick,
  "aria-label": ariaLabel,
  style,
  children,
}) => {
  const palette = TOY_PALETTES[variant];

  return (
    <motion.button
      type="button"
      aria-label={ariaLabel}
      whileTap={{ scaleX: 1.07, scaleY: 0.88, y: 2.5 }}
      transition={{ type: "spring", stiffness: 560, damping: 18 }}
      onPointerDown={onPointerDown}
      onClick={onClick}
      onKeyDown={
        !onPointerDown || onClick
          ? undefined
          : (e) => {
              if (isActivationKey(e.key)) {
                e.preventDefault();
                onPointerDown(e as unknown as React.PointerEvent<HTMLButtonElement>);
              }
            }
      }
      style={{
        position: "relative",
        width: size,
        height: size,
        borderRadius: 999,
        backgroundColor: palette.lip,
        border: `2.8px solid ${palette.ink}`,
        padding: 0,
        paddingBottom: 4,
        boxShadow: "0 4px 10px rgba(15,31,75,0.24)",
        display: "flex",
        alignItems: "stretch",
        justifyContent: "stretch",
        flexShrink: 0,
        overflow: "hidden",
        cursor: "pointer",
        ...style,
      }}
    >
      <div
        style={{
          position: "relative",
          flex: 1,
          borderRadius: 999,
          background: palette.face,
          boxShadow: `inset 0 2.5px 0 ${palette.rimTop}, inset 0 -2px 0 ${palette.bounceBottom}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 4,
            left: Math.round(size * 0.22),
            width: Math.round(size * 0.28),
            height: 5,
            borderRadius: 999,
            backgroundColor: "rgba(255,255,255,0.62)",
            transform: "rotate(-18deg)",
            pointerEvents: "none",
          }}
        />
        <div style={{ position: "relative", zIndex: 2, display: "flex", alignItems: "center", justifyContent: "center" }}>
          {children}
        </div>
      </div>
    </motion.button>
  );
};

interface ToyProgressBarProps {
  current: number;
  total: number;
  color?: "green" | "cyan" | "gold";
  showCounter?: boolean;
  progressOverride?: number;
}

const PROGRESS_FILL: Record<"green" | "cyan" | "gold", string> = {
  green: "linear-gradient(180deg, #86F85E 0%, #22C55E 65%, #16A34A 100%)",
  cyan: "linear-gradient(180deg, #7DD3FC 0%, #0EA5E9 65%, #0284C7 100%)",
  gold: "linear-gradient(180deg, #FEF08A 0%, #FACC15 55%, #F59E0B 100%)",
};

/** Dark-outlined glossy segmented progress bar inspired by modern cartoon mobile games. */
export const ToyProgressBar: React.FC<ToyProgressBarProps> = ({
  current,
  total,
  color = "gold",
  showCounter = true,
  progressOverride,
}) => {
  const safeTotal = Math.max(1, total);
  const pct =
    typeof progressOverride === "number"
      ? Math.max(0, Math.min(100, progressOverride))
      : Math.max(0, Math.min(100, Math.round((current / safeTotal) * 100)));

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "2px 20px 8px", zIndex: 15 }}>
      <div
        style={{
          position: "relative",
          flex: 1,
          height: 24,
          padding: 3,
          borderRadius: 999,
          backgroundColor: "#132252",
          border: "2.8px solid #0F1F4B",
          boxShadow: "inset 0 3px 5px rgba(0,0,0,0.4), 0 3px 0 rgba(15,31,75,0.2)",
          overflow: "hidden",
        }}
      >
        <motion.div
          animate={{ width: `${pct}%` }}
          transition={{ type: "spring", stiffness: 260, damping: 22 }}
          style={{
            position: "relative",
            height: "100%",
            borderRadius: 999,
            background: PROGRESS_FILL[color],
            boxShadow: "inset 0 2px 0 rgba(255,255,255,0.65)",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: 2,
              left: 6,
              right: 6,
              height: 4,
              borderRadius: 999,
              backgroundColor: "rgba(255,255,255,0.48)",
            }}
          />
        </motion.div>
        {/* Subtle vertical segment divider ticks */}
        {safeTotal > 1 && safeTotal <= 8 && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              pointerEvents: "none",
            }}
          >
            {Array.from({ length: safeTotal }).map((_, i) => (
              <div
                key={i}
                style={{
                  flex: 1,
                  borderRight: i < safeTotal - 1 ? "2px solid rgba(15,31,75,0.34)" : "none",
                }}
              />
            ))}
          </div>
        )}
      </div>

      {showCounter && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 4,
            height: 30,
            padding: "0 10px 0 7px",
            borderRadius: 999,
            background: "linear-gradient(180deg, #FFFFFF 0%, #E0F2FE 100%)",
            border: "2.5px solid #0F1F4B",
            boxShadow: "0 3px 0 #0F1F4B",
          }}
        >
          <StarIcon size={15} color="#FACC15" strokeColor="#92400E" />
          <span
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 900,
              fontSize: 13,
              color: "#0F1F4B",
              lineHeight: 1,
            }}
          >
            {Math.min(current, safeTotal)}/{safeTotal}
          </span>
        </div>
      )}
    </div>
  );
};

interface ToyCardProps {
  variant?: "green" | "purple" | "cyan" | "coral" | "gold" | "blue";
  onPointerDown?: (e: React.PointerEvent<HTMLButtonElement>) => void;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  "aria-label"?: string;
  animate?: { y?: number[] };
  transition?: { y?: { duration: number; delay?: number; repeat: number; ease: "easeInOut" } };
  style?: React.CSSProperties;
  children: React.ReactNode;
}

/** Reusable glossy cartoon-toy sprite container card with dark ink border, 3D inner lip, radial glow & squash press. */
export const ToyCard: React.FC<ToyCardProps> = ({
  variant = "cyan",
  onPointerDown,
  onClick,
  "aria-label": ariaLabel,
  animate,
  transition,
  style,
  children,
}) => {
  const palette = TOY_PALETTES[variant];

  return (
    <motion.button
      type="button"
      aria-label={ariaLabel}
      whileHover={{ scale: 1.03 }}
      whileTap={{ scaleX: 1.045, scaleY: 0.91, y: 4 }}
      animate={animate}
      transition={
        transition
          ? { ...transition, default: { type: "spring", stiffness: 520, damping: 18 } }
          : { type: "spring", stiffness: 520, damping: 18 }
      }
      onPointerDown={onPointerDown}
      onClick={onClick}
      onKeyDown={
        !onPointerDown || onClick
          ? undefined
          : (e) => {
              if (isActivationKey(e.key)) {
                e.preventDefault();
                onPointerDown(e as unknown as React.PointerEvent<HTMLButtonElement>);
              }
            }
      }
      style={{
        position: "relative",
        borderRadius: 26,
        backgroundColor: palette.lip,
        border: `3px solid ${palette.ink}`,
        padding: 0,
        paddingBottom: 6,
        boxShadow: "0 7px 16px rgba(15,31,75,0.28)",
        display: "flex",
        alignItems: "stretch",
        justifyContent: "stretch",
        overflow: "hidden",
        cursor: "pointer",
        ...style,
      }}
    >
      <div
        style={{
          position: "relative",
          flex: 1,
          borderRadius: 22,
          background: palette.face,
          boxShadow: `inset 0 3px 0 ${palette.rimTop}, inset 0 -4px 0 ${palette.bounceBottom}`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "flex-end",
          padding: "6px 8px 9px",
          overflow: "hidden",
        }}
      >
        {/* Radial inner spotlight behind character sprite */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "radial-gradient(circle at 50% 42%, rgba(255,255,255,0.34) 0%, rgba(255,255,255,0) 68%)",
            pointerEvents: "none",
          }}
        />
        <CandyGlint top={6} left={12} width={22} height={6} />
        {children}
      </div>
    </motion.button>
  );
};
