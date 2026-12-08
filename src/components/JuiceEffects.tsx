import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { StarIcon } from "./Icons";

interface TapSparkle {
  id: number;
  x: number;
  y: number;
  color: string;
}

const SPARKLE_COLORS = ["#FFE14D", "#FF7EB6", "#38BDF8", "#4ADE80", "#C084FC"];

/** Global lightweight candy sparkle layer whenever a child taps anywhere on the screen. */
export const TapSparkleLayer: React.FC<{ containerRef: React.RefObject<HTMLDivElement | null> }> = ({
  containerRef,
}) => {
  const [bursts, setBursts] = useState<TapSparkle[]>([]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const handlePointerDown = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const id = Date.now() + Math.floor(Math.random() * 10000);
      const color = SPARKLE_COLORS[id % SPARKLE_COLORS.length];
      setBursts((prev) => [...prev.slice(-6), { id, x, y, color }]);
      window.setTimeout(() => {
        setBursts((prev) => prev.filter((b) => b.id !== id));
      }, 520);
    };

    el.addEventListener("pointerdown", handlePointerDown, { passive: true });
    return () => el.removeEventListener("pointerdown", handlePointerDown);
  }, [containerRef]);

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        zIndex: 99,
        overflow: "hidden",
      }}
    >
      <AnimatePresence>
        {bursts.map((burst) => (
          <motion.div
            key={burst.id}
            initial={{ opacity: 1, scale: 0.35 }}
            animate={{ opacity: 0, scale: 1.45 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            style={{
              position: "absolute",
              left: burst.x - 28,
              top: burst.y - 28,
              width: 56,
              height: 56,
              pointerEvents: "none",
            }}
          >
            <div
              style={{
                position: "absolute",
                inset: 6,
                borderRadius: 999,
                border: `3px solid ${burst.color}`,
                opacity: 0.85,
              }}
            />
            {[0, 72, 144, 216, 288].map((deg) => (
              <div
                key={deg}
                style={{
                  position: "absolute",
                  left: "50%",
                  top: "50%",
                  width: 8,
                  height: 8,
                  borderRadius: 999,
                  backgroundColor: burst.color,
                  transform: `translate(-50%, -50%) rotate(${deg}deg) translateY(-22px)`,
                }}
              />
            ))}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};

interface ConfettiBurstProps {
  triggerKey: number | string;
  count?: number;
  originY?: string;
}

const CONFETTI_PALETTE = [
  "#FFE14D",
  "#FF7EB6",
  "#38BDF8",
  "#4ADE80",
  "#C084FC",
  "#FB923C",
  "#FFFFFF",
];

/** Celebratory multi-particle confetti cannon triggered whenever triggerKey increments. */
export const ConfettiBurst: React.FC<ConfettiBurstProps> = ({
  triggerKey,
  count = 20,
  originY = "45%",
}) => {
  if (!triggerKey) return null;

  return (
    <div
      key={triggerKey}
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        zIndex: 60,
        overflow: "hidden",
      }}
    >
      {Array.from({ length: count }).map((_, idx) => {
        const angle = (idx / count) * Math.PI * 2 + (idx % 3) * 0.25;
        const dist = 75 + ((idx * 37) % 130);
        const tx = Math.cos(angle) * dist;
        const ty = Math.sin(angle) * dist - 40;
        const color = CONFETTI_PALETTE[idx % CONFETTI_PALETTE.length];
        const size = 8 + (idx % 4) * 3;
        const isCircle = idx % 3 === 0;

        return (
          <motion.div
            key={idx}
            initial={{ x: 0, y: 0, scale: 0.2, opacity: 1, rotate: 0 }}
            animate={{
              x: tx,
              y: [0, ty, ty + 65],
              scale: [0.3, 1.15, 0.7],
              opacity: [1, 1, 0],
              rotate: (idx % 2 === 0 ? 1 : -1) * 240,
            }}
            transition={{ duration: 0.95, ease: "easeOut" }}
            style={{
              position: "absolute",
              left: "50%",
              top: originY,
              width: size,
              height: isCircle ? size : size * 0.65,
              borderRadius: isCircle ? 999 : 3,
              backgroundColor: color,
              boxShadow: "0 2px 4px rgba(0,0,0,0.12)",
            }}
          />
        );
      })}
    </div>
  );
};

/** Floating "+2 ★" reward pill that rockets upward when a child answers right. */
export const FloatingStarPop: React.FC<{ burstKey: number; text?: string }> = ({
  burstKey,
  text = "+2",
}) => {
  if (!burstKey) return null;

  return (
    <motion.div
      key={burstKey}
      initial={{ y: 10, scale: 0.4, opacity: 0 }}
      animate={{ y: -74, scale: [0.6, 1.25, 1], opacity: [0, 1, 1, 0] }}
      transition={{ duration: 0.9, ease: "easeOut" }}
      style={{
        position: "absolute",
        top: "42%",
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: 70,
        pointerEvents: "none",
        display: "flex",
        alignItems: "center",
        gap: 6,
        padding: "8px 18px",
        borderRadius: 999,
        background: "linear-gradient(180deg, #F59E0B 0%, #D97706 100%)",
        border: "3px solid #FFFFFF",
        boxShadow: "0 5px 0 #78350F, 0 12px 24px rgba(0,0,0,0.22)",
      }}
    >
      <StarIcon size={22} color="#FFFFFF" strokeColor="#78350F" />
      <span
        className="titan-clean"
        style={{
          fontSize: 20,
          color: "#FFFFFF",
          textShadow: "1.5px 0 0 #78350F, -1.5px 0 0 #78350F, 0 1.5px 0 #78350F, 0 -1.5px 0 #78350F, 0 2.5px 0 #78350F",
        }}
      >
        {text}
      </span>
    </motion.div>
  );
};

/** Glossy Sugar-Block highlight pill bar for top of jelly buttons & candy cards. */
export const GlossBar: React.FC<{ insetX?: number; top?: number; height?: number; opacity?: number }> = ({
  insetX = 14,
  top = 4,
  height = 10,
  opacity = 0.42,
}) => (
  <div
    style={{
      position: "absolute",
      top,
      left: insetX,
      right: insetX,
      height,
      borderRadius: 999,
      backgroundColor: `rgba(255, 255, 255, ${opacity})`,
      pointerEvents: "none",
    }}
  />
);
