import React from "react";
import { motion } from "framer-motion";

interface ZiyLogoProps {
  size?: number;
  animated?: boolean;
  style?: React.CSSProperties;
}

export const ZiyLogo: React.FC<ZiyLogoProps> = ({
  size = 56,
  animated = false,
  style,
}) => {
  if (!animated) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 140 140"
        xmlns="http://www.w3.org/2000/svg"
        style={{
          flexShrink: 0,
          display: "block",
          filter: "drop-shadow(0 4px 10px rgba(18, 21, 31, 0.2))",
          ...style,
        }}
      >
        <path
          d="M 26 24 L 106 18 L 100 116 L 20 108 Z"
          fill="#FFFFFF"
          stroke="#FFFFFF"
          strokeWidth="14"
          strokeLinejoin="round"
        />
        <path
          d="M 32 34 L 122 14 L 126 28 L 62 92 L 116 94 L 114 110 L 26 108 L 28 92 L 88 36 L 30 48 Z"
          fill="#FFFFFF"
          stroke="#FFFFFF"
          strokeWidth="14"
          strokeLinejoin="round"
        />
        <circle cx="58" cy="64" r="24" fill="#35B7FF" />
        <circle cx="76" cy="80" r="22" fill="#FFE135" />
        <path
          d="M 26 24 L 106 18 L 100 116 L 20 108 Z"
          fill="none"
          stroke="#12151F"
          strokeWidth="7.5"
          strokeLinejoin="round"
        />
        <path
          d="M 36 39 L 126 19 L 130 33 L 66 97 L 120 99 L 118 115 L 30 113 L 32 97 L 92 41 L 34 53 Z"
          fill="#FF5D73"
        />
        <path
          d="M 32 34 L 122 14 L 126 28 L 62 92 L 116 94 L 114 110 L 26 108 L 28 92 L 88 36 L 30 48 Z"
          fill="#12151F"
        />
        <path
          d="M 104 30 L 58 76"
          fill="none"
          stroke="#35B7FF"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M 130 10 L 132 15 L 137 17 L 132 19 L 130 24 L 128 19 L 123 17 L 128 15 Z"
          fill="#FFFFFF"
        />
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 140 140"
      xmlns="http://www.w3.org/2000/svg"
      style={{
        flexShrink: 0,
        display: "block",
        overflow: "visible",
        filter: "drop-shadow(0 12px 24px rgba(18, 21, 31, 0.22))",
        ...style,
      }}
    >
      {/* Beat 1: White Die-Cut Sticker Base + Outer Frame */}
      <motion.g
        initial={{ scale: 0.2, rotate: -14, opacity: 0 }}
        animate={{ scale: [0.2, 1.08, 1], rotate: [-14, 3, 0], opacity: 1 }}
        transition={{ type: "spring", stiffness: 340, damping: 16 }}
        style={{ transformOrigin: "70px 70px" }}
      >
        <path
          d="M 26 24 L 106 18 L 100 116 L 20 108 Z"
          fill="#FFFFFF"
          stroke="#FFFFFF"
          strokeWidth="14"
          strokeLinejoin="round"
        />
        <path
          d="M 32 34 L 122 14 L 126 28 L 62 92 L 116 94 L 114 110 L 26 108 L 28 92 L 88 36 L 30 48 Z"
          fill="#FFFFFF"
          stroke="#FFFFFF"
          strokeWidth="14"
          strokeLinejoin="round"
        />
        <path
          d="M 26 24 L 106 18 L 100 116 L 20 108 Z"
          fill="none"
          stroke="#12151F"
          strokeWidth="7.5"
          strokeLinejoin="round"
        />
      </motion.g>

      {/* Beat 2: Electric Sky & Sunny Yellow Pops */}
      <motion.circle
        cx="58"
        cy="64"
        r="24"
        fill="#35B7FF"
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: [0, 1.18, 1], opacity: 1 }}
        transition={{ delay: 0.14, type: "spring", stiffness: 380, damping: 14 }}
        style={{ transformOrigin: "58px 64px" }}
      />
      <motion.circle
        cx="76"
        cy="80"
        r="22"
        fill="#FFE135"
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: [0, 1.18, 1], opacity: 1 }}
        transition={{ delay: 0.22, type: "spring", stiffness: 380, damping: 14 }}
        style={{ transformOrigin: "76px 80px" }}
      />

      {/* Beat 3: Hot Coral 3D Offset Z */}
      <motion.path
        d="M 36 39 L 126 19 L 130 33 L 66 97 L 120 99 L 118 115 L 30 113 L 32 97 L 92 41 L 34 53 Z"
        fill="#FF5D73"
        initial={{ x: -14, y: 12, opacity: 0 }}
        animate={{ x: 0, y: 0, opacity: 1 }}
        transition={{ delay: 0.26, type: "spring", stiffness: 340, damping: 16 }}
      />

      {/* Beat 4: Bold Deep Navy Z + Speed Streak */}
      <motion.path
        d="M 32 34 L 122 14 L 126 28 L 62 92 L 116 94 L 114 110 L 26 108 L 28 92 L 88 36 L 30 48 Z"
        fill="#12151F"
        initial={{ scale: 1.35, opacity: 0 }}
        animate={{ scale: [1.35, 0.94, 1], opacity: 1 }}
        transition={{ delay: 0.32, type: "spring", stiffness: 360, damping: 15 }}
        style={{ transformOrigin: "76px 64px" }}
      />
      <motion.path
        d="M 104 30 L 58 76"
        fill="none"
        stroke="#35B7FF"
        strokeWidth="3"
        strokeLinecap="round"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ delay: 0.5, duration: 0.32, ease: "easeOut" }}
      />

      {/* Beat 5: Twinkling Corner Star Sparkle */}
      <motion.path
        d="M 130 10 L 132 15 L 137 17 L 132 19 L 130 24 L 128 19 L 123 17 L 128 15 Z"
        fill="#FFFFFF"
        initial={{ scale: 0, rotate: 0, opacity: 0 }}
        animate={{
          scale: [0, 1.45, 1, 1.25, 1],
          rotate: [0, 90, 90, 180, 180],
          opacity: 1,
        }}
        transition={{ delay: 0.56, duration: 0.9, repeat: Infinity, repeatDelay: 0.6 }}
        style={{ transformOrigin: "130px 17px" }}
      />
    </svg>
  );
};
