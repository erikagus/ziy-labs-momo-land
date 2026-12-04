import React, { useEffect } from "react";
import { motion } from "framer-motion";
import { ZiyLogo } from "../components/ZiyLogo";
import { playSquishPop, unlockAudio } from "../utils/audio";

interface SplashScreenProps {
  onDone: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onDone }) => {
  useEffect(() => {
    const timer = window.setTimeout(onDone, 1300);
    return () => window.clearTimeout(timer);
  }, [onDone]);

  return (
    <div
      onPointerDown={() => {
        unlockAudio();
        playSquishPop();
        onDone();
      }}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        backgroundImage: 'url("./assets/art/bg-home-kingdom.png")',
        backgroundSize: "cover",
        backgroundPosition: "center",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 16,
        cursor: "pointer",
        overflow: "hidden",
      }}
    >
      <motion.div
        initial={{ scale: 0.65, y: 30, opacity: 0 }}
        animate={{ scale: 1, y: [0, -14, 0], opacity: 1 }}
        transition={{
          scale: { type: "spring", stiffness: 280, damping: 14 },
          y: { duration: 1.4, repeat: Infinity, ease: "easeInOut" },
          opacity: { duration: 0.3 },
        }}
        style={{
          width: 210,
          height: 210,
          borderRadius: 999,
          backgroundColor: "rgba(255, 255, 255, 0.72)",
          border: "5px solid #FFFFFF",
          boxShadow: "0 18px 40px rgba(126, 34, 206, 0.25)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <img
          src="./assets/art/momo-celebrate-win.png"
          alt="Momo"
          style={{ width: 178, height: 178, objectFit: "contain" }}
        />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.85, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ delay: 0.12, type: "spring", stiffness: 300, damping: 18 }}
        style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}
      >
        <div
          className="titan-sticker-lg"
          style={{
            fontSize: 42,
            lineHeight: "44px",
            color: "#FFE14D",
            textAlign: "center",
          }}
        >
          MOMO LAND
        </div>
        <div
          style={{
            padding: "6px 16px",
            borderRadius: 999,
            backgroundColor: "rgba(255, 255, 255, 0.92)",
            border: "2.5px solid #FFFFFF",
            boxShadow: "0 4px 12px rgba(45, 27, 78, 0.16)",
          }}
        >
          <ZiyLogo />
        </div>
      </motion.div>
    </div>
  );
};
