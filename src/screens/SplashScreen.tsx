import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ZiyLogo } from "../components/ZiyLogo";
import { playSquishPop, playStarFly, unlockAudio } from "../utils/audio";

interface SplashScreenProps {
  onDone: () => void;
}

const STUDIO_CONFETTI = [
  { angle: 28, dist: 128, color: "#35B7FF", size: 14, delay: 0.18 },
  { angle: 95, dist: 136, color: "#FF5D73", size: 12, delay: 0.22 },
  { angle: 148, dist: 126, color: "#FFE135", size: 16, delay: 0.2 },
  { angle: 215, dist: 132, color: "#4ADE80", size: 13, delay: 0.25 },
  { angle: 280, dist: 124, color: "#C084FC", size: 14, delay: 0.21 },
  { angle: 335, dist: 134, color: "#35B7FF", size: 11, delay: 0.27 },
];

export const SplashScreen: React.FC<SplashScreenProps> = ({ onDone }) => {
  const [phase, setPhase] = useState<"studio" | "title">("studio");

  useEffect(() => {
    const titleTimer = window.setTimeout(() => {
      setPhase("title");
    }, 1350);
    const doneTimer = window.setTimeout(onDone, 2900);

    return () => {
      window.clearTimeout(titleTimer);
      window.clearTimeout(doneTimer);
    };
  }, [onDone]);

  return (
    <div
      onPointerDown={() => {
        unlockAudio();
        playSquishPop();
        playStarFly();
        onDone();
      }}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        cursor: "pointer",
        overflow: "hidden",
        backgroundColor: "#FFFDF8",
      }}
    >
      <AnimatePresence mode="wait">
        {phase === "studio" ? (
          <motion.div
            key="studio-beat"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.08 }}
            transition={{ duration: 0.32 }}
            style={{
              position: "relative",
              width: "100%",
              height: "100%",
              background: "radial-gradient(circle at 50% 45%, #FFFDF8 0%, #FEF3C7 55%, #E0F2FE 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              overflow: "hidden",
            }}
          >
            {/* Expanding Comic Halo Rings */}
            {[0, 1].map((idx) => (
              <motion.div
                key={idx}
                initial={{ scale: 0.4, opacity: 0.7 }}
                animate={{ scale: 2.3, opacity: 0 }}
                transition={{
                  duration: 1.25,
                  delay: 0.1 + idx * 0.28,
                  ease: "easeOut",
                }}
                style={{
                  position: "absolute",
                  width: 170,
                  height: 170,
                  borderRadius: 999,
                  border: idx === 0 ? "5px solid #35B7FF" : "4px dashed #FF5D73",
                  pointerEvents: "none",
                }}
              />
            ))}

            {/* Orbiting Candy Confetti Dots */}
            {STUDIO_CONFETTI.map((dot, idx) => {
              const rad = (dot.angle * Math.PI) / 180;
              const tx = Math.cos(rad) * dot.dist;
              const ty = Math.sin(rad) * dot.dist;
              return (
                <motion.div
                  key={idx}
                  initial={{ x: 0, y: 0, scale: 0, opacity: 0 }}
                  animate={{ x: tx, y: ty, scale: [0, 1.3, 1], opacity: [0, 1, 0.85] }}
                  transition={{ delay: dot.delay, duration: 0.7, ease: "easeOut" }}
                  style={{
                    position: "absolute",
                    width: dot.size,
                    height: dot.size,
                    borderRadius: 999,
                    backgroundColor: dot.color,
                    border: "2.5px solid #FFFFFF",
                    boxShadow: "0 3px 8px rgba(18, 21, 31, 0.16)",
                    pointerEvents: "none",
                  }}
                />
              );
            })}

            {/* Center Stage Kinetic Ziy Labs Icon Mark (No Text) */}
            <motion.div
              animate={{ rotate: [0, -2, 2, 0] }}
              transition={{ delay: 0.65, duration: 0.7, ease: "easeInOut" }}
            >
              <ZiyLogo size={168} animated />
            </motion.div>
          </motion.div>
        ) : (
          <motion.div
            key="title-beat"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            style={{
              position: "relative",
              width: "100%",
              height: "100%",
              backgroundImage: 'url("./assets/art/bg-home-kingdom.webp")',
              backgroundSize: "cover",
              backgroundPosition: "center",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "56px 24px 36px",
              overflow: "hidden",
            }}
          >
            <div style={{ height: 12 }} />

            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
              <motion.div
                initial={{ scale: 0.45, y: 36, opacity: 0 }}
                animate={{ scale: 1, y: [0, -12, 0], opacity: 1 }}
                transition={{
                  scale: { type: "spring", stiffness: 300, damping: 14 },
                  y: { delay: 0.25, duration: 1.3, repeat: Infinity, ease: "easeInOut" },
                  opacity: { duration: 0.28 },
                }}
                style={{
                  position: "relative",
                  width: 214,
                  height: 214,
                  borderRadius: 999,
                  backgroundColor: "rgba(255, 255, 255, 0.76)",
                  border: "5px solid #FFFFFF",
                  boxShadow: "0 18px 40px rgba(126, 34, 206, 0.26)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <img
                  src="./assets/art/momo-celebrate-win.png"
                  alt="Momo"
                  style={{ width: 180, height: 180, objectFit: "contain" }}
                />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, scale: 0.78, y: 14 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ delay: 0.14, type: "spring", stiffness: 320, damping: 16 }}
                className="titan-sticker-lg"
                style={{
                  fontSize: 44,
                  lineHeight: "46px",
                  color: "#FFE14D",
                  textAlign: "center",
                }}
              >
                MOMO LAND
              </motion.div>

              {/* Candy Loading Shimmer Bar */}
              <div
                style={{
                  width: 176,
                  height: 14,
                  padding: 3,
                  borderRadius: 999,
                  backgroundColor: "rgba(91, 33, 182, 0.35)",
                  border: "2.5px solid #FFFFFF",
                  overflow: "hidden",
                }}
              >
                <motion.div
                  initial={{ width: "8%" }}
                  animate={{ width: "100%" }}
                  transition={{ duration: 1.45, ease: "easeInOut" }}
                  style={{
                    height: "100%",
                    borderRadius: 999,
                    background: "linear-gradient(90deg, #FDE047 0%, #FB7185 55%, #38BDF8 100%)",
                  }}
                />
              </div>
            </div>

            {/* Clean Icon-Only Studio Seal at Bottom */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: [0, -4, 0] }}
              transition={{
                opacity: { delay: 0.22, duration: 0.3 },
                y: { delay: 0.4, duration: 1.6, repeat: Infinity, ease: "easeInOut" },
              }}
            >
              <ZiyLogo size={54} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
