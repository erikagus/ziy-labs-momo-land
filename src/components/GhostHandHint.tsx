import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

export function useIdleHint(timeoutMs = 4000, enabled = true): boolean {
  const [idle, setIdle] = useState(false);

  useEffect(() => {
    if (!enabled) {
      setIdle(false);
      return;
    }

    let timer = window.setTimeout(() => setIdle(true), timeoutMs);

    const resetTimer = () => {
      setIdle(false);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setIdle(true), timeoutMs);
    };

    window.addEventListener("pointerdown", resetTimer, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("pointerdown", resetTimer);
    };
  }, [timeoutMs, enabled]);

  return idle;
}

interface GhostHandHintProps {
  visible: boolean;
  x: number | string;
  y: number | string;
}

export const GhostHandHint: React.FC<GhostHandHintProps> = ({ visible, x, y }) => {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="ghost-hand-hint"
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8 }}
          transition={{ duration: 0.25 }}
          style={{
            position: "absolute",
            left: x,
            top: y,
            width: 78,
            height: 78,
            pointerEvents: "none",
            zIndex: 40,
          }}
        >
          <motion.div
            animate={{ scale: [0.9, 1.22, 0.9], opacity: [0.85, 0.25, 0.85] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: 54,
              height: 54,
              borderRadius: 999,
              backgroundColor: "rgba(53, 183, 255, 0.18)",
              border: "2px dashed rgba(255, 255, 255, 0.9)",
            }}
          />
          <motion.div
            animate={{ scale: [0.95, 1.12, 0.95] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
            style={{
              position: "absolute",
              top: 9,
              left: 9,
              width: 36,
              height: 36,
              borderRadius: 999,
              backgroundColor: "rgba(255, 255, 255, 0.48)",
              border: "2px solid rgba(53, 183, 255, 0.65)",
            }}
          />
          <motion.div
            animate={{
              x: [4, -3, 4],
              y: [4, -4, 4],
              scale: [1, 0.9, 1],
            }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
            style={{
              position: "absolute",
              top: 16,
              left: 16,
            }}
          >
            <svg
              width="54"
              height="54"
              viewBox="0 0 64 64"
              fill="none"
              style={{
                transform: "rotate(-16deg)",
                filter: "drop-shadow(0 6px 10px rgba(18, 21, 31, 0.28))",
              }}
            >
              <path
                d="M27 10c0-3.3 2.7-6 6-6s6 2.7 6 6v17.5c1.3-.7 2.8-1 4.4-.8 2.6.3 4.8 2.1 5.6 4.5 1.4-.4 3-.2 4.3.7 2.1 1.4 3.2 4 2.7 6.5l-1.9 9.5C52.6 54.4 46.8 59 40 59H30.5c-5.8 0-11-3.3-13.6-8.4l-5.7-11.2c-1.5-2.9-.3-6.5 2.6-8 2.7-1.4 6-.5 7.7 2L27 39V10Z"
                fill="#FFE6D1"
                stroke="#FFFFFF"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
              <path d="M33 8v18" stroke="#FFF8F2" strokeWidth="3" strokeLinecap="round" />
              <path
                d="M28 45c2.5 5 7 7 12.5 7 5 0 9.2-2.8 11-7"
                stroke="#F5BE98"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </svg>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
