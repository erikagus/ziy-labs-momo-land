import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import type { BathMascotMood, BubbleWashMascotId } from "../utils/gameLogic";

interface BathMascotSvgProps {
  mascotId: BubbleWashMascotId;
  mood: BathMascotMood;
}

/**
 * BabyBus-style expressive kawaii 2D rigged SVG puppets for Mandi Busa.
 * Separate animated head, ears, arms, eyes, brows, mouth, cheeks & shower water curtains.
 */
export const BathMascotSvg: React.FC<BathMascotSvgProps> = ({ mascotId, mood }) => {
  const [isBlinking, setIsBlinking] = useState(false);

  // Natural auto-blink every ~3.1s when eyes are open
  useEffect(() => {
    if (mood !== "idle" && mood !== "dirty") {
      setIsBlinking(false);
      return;
    }
    let closeTimer: number | null = null;
    const loop = window.setInterval(() => {
      setIsBlinking(true);
      closeTimer = window.setTimeout(() => setIsBlinking(false), 140);
    }, 3100);
    return () => {
      window.clearInterval(loop);
      if (closeTimer !== null) window.clearTimeout(closeTimer);
    };
  }, [mood]);

  const leftArmAnim =
    mood === "dance"
      ? { rotate: [-28, 36, -28] }
      : mood === "tickle"
        ? { rotate: [-22, 18, -22] }
        : mood === "splash"
          ? { rotate: [-18, 12, -18] }
          : mood === "bonk"
            ? { rotate: 42 }
            : mood === "dirty"
              ? { rotate: -10 }
              : { rotate: [-4, 8, -4] };

  const rightArmAnim =
    mood === "dance"
      ? { rotate: [28, -36, 28] }
      : mood === "tickle"
        ? { rotate: [22, -18, 22] }
        : mood === "splash"
          ? { rotate: [18, -12, 18] }
          : mood === "bonk"
            ? { rotate: -42 }
            : mood === "dirty"
              ? { rotate: 10 }
              : { rotate: [4, -8, 4] };

  const armTransition =
    mood === "dance"
      ? { duration: 0.48, repeat: Infinity, ease: "easeInOut" as const }
      : mood === "tickle" || mood === "splash"
        ? { duration: 0.28, repeat: Infinity, ease: "easeInOut" as const }
        : { duration: 2.2, repeat: Infinity, ease: "easeInOut" as const };

  const headAnim =
    mood === "dance"
      ? { rotate: [-7, 7, -7], y: [0, -4, 0] }
      : mood === "tickle"
        ? { rotate: [-5, 5, -5], y: [0, -2, 0] }
        : mood === "splash"
          ? { rotate: [-3, 3, -3], y: [0, 3, 0] }
          : mood === "bonk"
            ? { y: [0, 7, -2, 0], scaleY: [1, 0.9, 1.04, 1] }
            : { y: [0, -2, 0] };

  const headTransition =
    mood === "dance"
      ? { duration: 0.52, repeat: Infinity, ease: "easeInOut" as const }
      : mood === "tickle"
        ? { duration: 0.3, repeat: Infinity, ease: "easeInOut" as const }
        : mood === "bonk"
          ? { duration: 0.42, ease: "easeOut" as const }
          : { duration: 2.4, repeat: Infinity, ease: "easeInOut" as const };

  const strokeColor =
    mascotId === "koko" ? "#248066" : mascotId === "lulu" ? "#286DB0" : "#8A5322";

  const eyeY = 104;
  const eyeLx = 95;
  const eyeRx = 145;
  const cheekOpacity = mood === "tickle" || mood === "blow" || mood === "dance" ? 0.92 : 0.62;

  const renderEyes = () => {
    if (mood === "tickle" || mood === "dance") {
      return (
        <g>
          {/* Joyful curved laughing eyes (^ ^) */}
          <path
            d={`M${eyeLx - 12} ${eyeY + 3} Q${eyeLx} ${eyeY - 12} ${eyeLx + 12} ${eyeY + 3}`}
            fill="none"
            stroke="#1E293B"
            strokeWidth="5.2"
            strokeLinecap="round"
          />
          <path
            d={`M${eyeRx - 12} ${eyeY + 3} Q${eyeRx} ${eyeY - 12} ${eyeRx + 12} ${eyeY + 3}`}
            fill="none"
            stroke="#1E293B"
            strokeWidth="5.2"
            strokeLinecap="round"
          />
          {mood === "dance" && (
            <>
              <circle cx={eyeLx - 14} cy={eyeY - 11} r="3.4" fill="#FDE047" />
              <circle cx={eyeRx + 14} cy={eyeY - 11} r="3.4" fill="#FDE047" />
            </>
          )}
        </g>
      );
    }

    if (mood === "splash") {
      return (
        <g>
          {/* Refreshing squint eyes (> <) */}
          <path
            d={`M${eyeLx - 10} ${eyeY - 7} L${eyeLx + 4} ${eyeY} L${eyeLx - 10} ${eyeY + 7}`}
            fill="none"
            stroke="#1E293B"
            strokeWidth="4.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d={`M${eyeRx + 10} ${eyeY - 7} L${eyeRx - 4} ${eyeY} L${eyeRx + 10} ${eyeY + 7}`}
            fill="none"
            stroke="#1E293B"
            strokeWidth="4.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      );
    }

    if (isBlinking) {
      return (
        <g>
          <path
            d={`M${eyeLx - 11} ${eyeY + 2} Q${eyeLx} ${eyeY + 8} ${eyeLx + 11} ${eyeY + 2}`}
            fill="none"
            stroke="#1E293B"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          <path
            d={`M${eyeRx - 11} ${eyeY + 2} Q${eyeRx} ${eyeY + 8} ${eyeRx + 11} ${eyeY + 2}`}
            fill="none"
            stroke="#1E293B"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
        </g>
      );
    }

    if (mood === "bonk") {
      return (
        <g>
          {/* Cute wide startled eyes (O O) */}
          {[eyeLx, eyeRx].map((cx) => (
            <g key={cx}>
              <circle cx={cx} cy={eyeY} r="13" fill="#FFFFFF" stroke="#1E293B" strokeWidth="3.2" />
              <circle cx={cx} cy={eyeY} r="5.5" fill="#1E293B" />
              <circle cx={cx - 2.2} cy={eyeY - 2.5} r="2.2" fill="#FFFFFF" />
            </g>
          ))}
        </g>
      );
    }

    const pupilShiftX = mood === "blow" ? 3.5 : 0;
    const pupilShiftY = mood === "blow" ? -3.2 : 0;

    return (
      <g>
        {/* Big glossy BabyBus kawaii eyes */}
        {[eyeLx, eyeRx].map((cx) => (
          <g key={cx}>
            <ellipse cx={cx} cy={eyeY} rx="12" ry="13.5" fill="#1E293B" />
            <circle cx={cx - 3.5 + pupilShiftX} cy={eyeY - 4.5 + pupilShiftY} r="4.6" fill="#FFFFFF" />
            <circle cx={cx + 3.8 + pupilShiftX} cy={eyeY + 4 + pupilShiftY} r="2.1" fill="#FFFFFF" opacity="0.9" />
          </g>
        ))}

        {/* Sad watery eyebrows & glint when dirty */}
        {mood === "dirty" && (
          <g>
            <path
              d={`M${eyeLx - 14} ${eyeY - 14} Q${eyeLx - 2} ${eyeY - 22} ${eyeLx + 10} ${eyeY - 17}`}
              fill="none"
              stroke={strokeColor}
              strokeWidth="4"
              strokeLinecap="round"
            />
            <path
              d={`M${eyeRx - 10} ${eyeY - 17} Q${eyeRx + 2} ${eyeY - 22} ${eyeRx + 14} ${eyeY - 14}`}
              fill="none"
              stroke={strokeColor}
              strokeWidth="4"
              strokeLinecap="round"
            />
            <circle cx={eyeLx - 8} cy={eyeY + 11} r="2.8" fill="#7DD3FC" opacity="0.9" />
            <circle cx={eyeRx + 8} cy={eyeY + 11} r="2.8" fill="#7DD3FC" opacity="0.9" />
          </g>
        )}
      </g>
    );
  };

  const renderMouth = () => {
    const my = mascotId === "lulu" ? 132 : 128;
    if (mood === "blow") {
      return (
        <ellipse cx="120" cy={my} rx="7.5" ry="9" fill="#E11D48" stroke="#1E293B" strokeWidth="2.8" />
      );
    }
    if (mood === "bonk") {
      return (
        <circle cx="120" cy={my} r="7" fill="#FB7185" stroke="#1E293B" strokeWidth="2.8" />
      );
    }
    if (mood === "dirty") {
      return (
        <path
          d={`M108 ${my + 5} Q120 ${my - 4} 132 ${my + 5}`}
          fill="none"
          stroke="#1E293B"
          strokeWidth="3.8"
          strokeLinecap="round"
        />
      );
    }
    if (mood === "tickle" || mood === "splash" || mood === "dance") {
      return (
        <g>
          <path
            d={`M103 ${my - 4} Q120 ${my + 22} 137 ${my - 4} Z`}
            fill="#9F1239"
            stroke="#1E293B"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <ellipse cx="120" cy={my + 6} rx="9" ry="5.2" fill="#FDA4AF" />
        </g>
      );
    }
    return (
      <path
        d={`M107 ${my - 1} Q120 ${my + 10} 133 ${my - 1}`}
        fill="none"
        stroke="#1E293B"
        strokeWidth="3.8"
        strokeLinecap="round"
      />
    );
  };

  const renderWaterCascade = () => {
    if (mood !== "splash") return null;
    return (
      <g pointerEvents="none">
        {[72, 102, 134, 166].map((x, idx) => (
          <motion.path
            key={x}
            d={`M${x} 52 Q${x - 3} 90 ${x + 2} 126`}
            fill="none"
            stroke="rgba(224,242,254,0.88)"
            strokeWidth="5"
            strokeLinecap="round"
            animate={{ pathLength: [0.3, 1, 0.3], opacity: [0.55, 0.95, 0.55], y: [0, 8, 0] }}
            transition={{ duration: 0.45, delay: idx * 0.08, repeat: Infinity }}
          />
        ))}
        {[82, 158].map((x, idx) => (
          <motion.circle
            key={idx}
            cx={x}
            cy="118"
            r="4.2"
            fill="#E0F2FE"
            stroke="#38BDF8"
            strokeWidth="1.2"
            animate={{ y: [0, 26], opacity: [1, 0] }}
            transition={{ duration: 0.55, delay: idx * 0.18, repeat: Infinity }}
          />
        ))}
      </g>
    );
  };

  const renderBonkStars = () => {
    if (mood !== "bonk") return null;
    return (
      <motion.g
        initial={{ scale: 0, y: 8 }}
        animate={{ scale: [0.8, 1.25, 1], y: [0, -10, -4] }}
        transition={{ duration: 0.35 }}
      >
        <path
          d="M120 18 L124 29 L136 29 L126 36 L130 47 L120 40 L110 47 L114 36 L104 29 L116 29 Z"
          fill="#FDE047"
          stroke="#B45309"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
      </motion.g>
    );
  };

  if (mascotId === "lulu") {
    return (
      <svg viewBox="0 0 240 240" width="100%" height="100%" style={{ overflow: "visible" }}>
        <defs>
          <radialGradient id="luluSkin" cx="40%" cy="32%" r="72%">
            <stop offset="0%" stopColor="#A5D8FF" />
            <stop offset="68%" stopColor="#60B2F7" />
            <stop offset="100%" stopColor="#3B8CE0" />
          </radialGradient>
          <linearGradient id="luluOveralls" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="100%" stopColor="#FACC15" />
          </linearGradient>
        </defs>

        {/* Animated Left & Right Arms */}
        <motion.g
          style={{ originX: "78px", originY: "172px" }}
          animate={leftArmAnim}
          transition={armTransition}
        >
          <ellipse cx="64" cy="182" rx="16" ry="25" transform="rotate(28 64 182)" fill="url(#luluSkin)" stroke={strokeColor} strokeWidth="3.5" />
        </motion.g>
        <motion.g
          style={{ originX: "162px", originY: "172px" }}
          animate={rightArmAnim}
          transition={armTransition}
        >
          <ellipse cx="176" cy="182" rx="16" ry="25" transform="rotate(-28 176 182)" fill="url(#luluSkin)" stroke={strokeColor} strokeWidth="3.5" />
        </motion.g>

        {/* Chubby Body + Sunny Yellow Overalls */}
        <ellipse cx="120" cy="194" rx="52" ry="52" fill="url(#luluSkin)" stroke={strokeColor} strokeWidth="3.8" />
        <path
          d="M78 182 Q120 172 162 182 L166 232 Q120 242 74 232 Z"
          fill="url(#luluOveralls)"
          stroke="#B45309"
          strokeWidth="3.2"
        />
        <rect x="86" y="156" width="12" height="32" rx="6" fill="#FDE047" stroke="#B45309" strokeWidth="2.4" />
        <rect x="142" y="156" width="12" height="32" rx="6" fill="#FDE047" stroke="#B45309" strokeWidth="2.4" />

        {/* Head + Floppy Independent Animated Ears */}
        <motion.g
          style={{ originX: "120px", originY: "130px" }}
          animate={headAnim}
          transition={headTransition}
        >
          {/* Left Floppy Ear */}
          <motion.g
            style={{ originX: "68px", originY: "102px" }}
            animate={{ rotate: mood === "dance" || mood === "tickle" ? [-10, 10, -10] : [-3, 3, -3] }}
            transition={{ duration: mood === "dance" ? 0.5 : 2.5, repeat: Infinity }}
          >
            <ellipse cx="44" cy="102" rx="34" ry="42" transform="rotate(-12 44 102)" fill="url(#luluSkin)" stroke={strokeColor} strokeWidth="3.8" />
            <ellipse cx="48" cy="104" rx="22" ry="29" transform="rotate(-12 48 104)" fill="#FDBA94" />
          </motion.g>

          {/* Right Floppy Ear */}
          <motion.g
            style={{ originX: "172px", originY: "102px" }}
            animate={{ rotate: mood === "dance" || mood === "tickle" ? [10, -10, 10] : [3, -3, 3] }}
            transition={{ duration: mood === "dance" ? 0.5 : 2.5, repeat: Infinity }}
          >
            <ellipse cx="196" cy="102" rx="34" ry="42" transform="rotate(12 196 102)" fill="url(#luluSkin)" stroke={strokeColor} strokeWidth="3.8" />
            <ellipse cx="192" cy="104" rx="22" ry="29" transform="rotate(12 192 104)" fill="#FDBA94" />
          </motion.g>

          {/* Round Head */}
          <ellipse cx="120" cy="102" rx="58" ry="52" fill="url(#luluSkin)" stroke={strokeColor} strokeWidth="3.8" />
          {/* Soft forehead gloss */}
          <ellipse cx="98" cy="68" rx="18" ry="8" transform="rotate(-18 98 68)" fill="rgba(255,255,255,0.45)" />

          {/* Rosy Cheeks */}
          <ellipse cx="78" cy="120" rx="11" ry="7.5" fill="#FDA4AF" opacity={cheekOpacity} />
          <ellipse cx="162" cy="120" rx="11" ry="7.5" fill="#FDA4AF" opacity={cheekOpacity} />

          {/* Eyes & Mouth */}
          {renderEyes()}
          {renderMouth()}

          {/* Cute Wiggling Baby Trunk */}
          <motion.path
            d="M111 108 Q120 105 129 108 Q130 124 121 124 Q112 124 111 108 Z"
            fill="#60B2F7"
            stroke={strokeColor}
            strokeWidth="2.8"
            style={{ originX: "120px", originY: "108px" }}
            animate={
              mood === "blow"
                ? { rotate: [-14, 14, -14], scaleY: 0.9 }
                : mood === "dance"
                  ? { rotate: [-10, 10, -10] }
                  : { rotate: [-2, 2, -2] }
            }
            transition={{ duration: mood === "blow" ? 0.45 : 2, repeat: Infinity }}
          />

          {renderWaterCascade()}
          {renderBonkStars()}
        </motion.g>
      </svg>
    );
  }

  // Koko si Dino (default) — chubby mint-teal baby dinosaur
  return (
    <svg viewBox="0 0 240 240" width="100%" height="100%" style={{ overflow: "visible" }}>
      <defs>
        <radialGradient id="kokoSkin" cx="40%" cy="30%" r="74%">
          <stop offset="0%" stopColor="#9AF2D8" />
          <stop offset="68%" stopColor="#5CD1B2" />
          <stop offset="100%" stopColor="#35A98A" />
        </radialGradient>
        <radialGradient id="kokoBelly" cx="50%" cy="38%" r="68%">
          <stop offset="0%" stopColor="#FEF9C3" />
          <stop offset="100%" stopColor="#FDE047" />
        </radialGradient>
      </defs>

      {/* Cute little tail peeking left */}
      <motion.path
        d="M68 206 Q36 196 42 178 Q58 178 76 192 Z"
        fill="url(#kokoSkin)"
        stroke={strokeColor}
        strokeWidth="3.5"
        strokeLinejoin="round"
        style={{ originX: "72px", originY: "198px" }}
        animate={{ rotate: mood === "dance" || mood === "tickle" ? [-10, 10, -10] : [-3, 3, -3] }}
        transition={{ duration: mood === "dance" ? 0.45 : 2.1, repeat: Infinity }}
      />

      {/* Animated Left & Right Stubby Arms */}
      <motion.g
        style={{ originX: "72px", originY: "168px" }}
        animate={leftArmAnim}
        transition={armTransition}
      >
        <ellipse cx="56" cy="176" rx="16" ry="26" transform="rotate(34 56 176)" fill="url(#kokoSkin)" stroke={strokeColor} strokeWidth="3.5" />
      </motion.g>
      <motion.g
        style={{ originX: "168px", originY: "168px" }}
        animate={rightArmAnim}
        transition={armTransition}
      >
        <ellipse cx="184" cy="176" rx="16" ry="26" transform="rotate(-34 184 176)" fill="url(#kokoSkin)" stroke={strokeColor} strokeWidth="3.5" />
      </motion.g>

      {/* Chubby Dino Body + Creamy Yellow Belly */}
      <ellipse cx="120" cy="194" rx="56" ry="54" fill="url(#kokoSkin)" stroke={strokeColor} strokeWidth="3.8" />
      <ellipse cx="120" cy="200" rx="34" ry="38" fill="url(#kokoBelly)" stroke="#CA8A04" strokeWidth="2.4" opacity="0.96" />

      {/* Expressive Animated Head */}
      <motion.g
        style={{ originX: "120px", originY: "132px" }}
        animate={headAnim}
        transition={headTransition}
      >
        {/* 3 Cute Rounded Dino Head Crests */}
        <path
          d="M100 54 Q108 32 117 48 Q125 28 134 48 Q144 36 146 58 Z"
          fill="#6EE7B7"
          stroke={strokeColor}
          strokeWidth="3.2"
          strokeLinejoin="round"
        />

        {/* Chubby Pear-Shaped Dino Head */}
        <ellipse cx="120" cy="106" rx="62" ry="54" fill="url(#kokoSkin)" stroke={strokeColor} strokeWidth="3.8" />
        {/* Soft glossy highlight */}
        <ellipse cx="96" cy="72" rx="20" ry="9" transform="rotate(-18 96 72)" fill="rgba(255,255,255,0.45)" />

        {/* Rosy Cheeks */}
        <ellipse cx="76" cy="122" rx="12" ry="8" fill="#FDA4AF" opacity={cheekOpacity} />
        <ellipse cx="164" cy="122" rx="12" ry="8" fill="#FDA4AF" opacity={cheekOpacity} />

        {/* Eyes & Mouth */}
        {renderEyes()}
        {renderMouth()}

        {/* Cute tiny nostrils */}
        <circle cx="114" cy="113" r="2.2" fill={strokeColor} opacity="0.65" />
        <circle cx="126" cy="113" r="2.2" fill={strokeColor} opacity="0.65" />

        {renderWaterCascade()}
        {renderBonkStars()}
      </motion.g>
    </svg>
  );
};
