import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { CloseIcon, MusicNoteIcon, SoundOnIcon } from "../components/Icons";
import { GlossBar } from "../components/JuiceEffects";
import { playBoing, playPeekaboo, playSquishPop, unlockAudio } from "../utils/audio";
import { impactLight, notifySuccess } from "../utils/haptics";

interface ParentalGateScreenProps {
  musicEnabled: boolean;
  voiceEnabled: boolean;
  onToggleMusic: () => void;
  onToggleVoice: () => void;
  onSuccess: () => void;
  onGoHome: () => void;
  onCancel: () => void;
}

const DIGIT_WORDS = [
  "NOL",
  "SATU",
  "DUA",
  "TIGA",
  "EMPAT",
  "LIMA",
  "ENAM",
  "TUJUH",
  "DELAPAN",
  "SEMBILAN",
];

function generateChallenge(): number[] {
  return [
    Math.floor(Math.random() * 9) + 1,
    Math.floor(Math.random() * 10),
    Math.floor(Math.random() * 9) + 1,
  ];
}

export const ParentalGateScreen: React.FC<ParentalGateScreenProps> = ({
  musicEnabled,
  voiceEnabled,
  onToggleMusic,
  onToggleVoice,
  onSuccess,
  onGoHome,
  onCancel,
}) => {
  const [challenge, setChallenge] = useState<number[]>(() => generateChallenge());
  const [entered, setEntered] = useState<number[]>([]);
  const [shake, setShake] = useState(false);

  const challengeWords = useMemo(
    () => challenge.map((d) => DIGIT_WORDS[d]).join(" · "),
    [challenge]
  );

  const checkUnlock = (vals: number[]) => {
    if (vals.length !== 3) return;
    const matched = vals.every((val, idx) => val === challenge[idx]);
    if (matched) {
      playPeekaboo();
      void notifySuccess();
      window.setTimeout(onSuccess, 160);
    } else {
      playBoing();
      setShake(true);
      window.setTimeout(() => {
        setShake(false);
        setEntered([]);
        setChallenge(generateChallenge());
      }, 480);
    }
  };

  const handleDigit = (digit: number) => {
    if (entered.length >= 3) return;
    unlockAudio();
    playSquishPop();
    void impactLight();
    const next = [...entered, digit];
    setEntered(next);
    checkUnlock(next);
  };

  const handleBackspace = () => {
    unlockAudio();
    playSquishPop();
    void impactLight();
    setEntered((prev) => prev.slice(0, -1));
  };

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        backgroundImage: 'url("./assets/art/bg-sugar-settings.webp")',
        backgroundSize: "cover",
        backgroundPosition: "center",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "16px 20px 20px",
        overflow: "hidden",
      }}
    >
      {/* Top Sugar-Block Header Row */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
        <div
          style={{
            padding: "9px 28px",
            borderRadius: 999,
            backgroundColor: "rgba(255, 255, 255, 0.85)",
            border: "3px solid #FFFFFF",
            boxShadow: "0 5px 0 rgba(234, 88, 12, 0.25)",
          }}
        >
          <span className="titan-clean" style={{ fontSize: 22, color: "#EA580C" }}>
            PENGATURAN
          </span>
        </div>

        <motion.button
          whileTap={{ scale: 0.88 }}
          aria-label="Tutup"
          onPointerDown={() => {
            unlockAudio();
            playSquishPop();
            void impactLight();
            onCancel();
          }}
          style={{
            position: "absolute",
            right: 0,
            width: 42,
            height: 42,
            borderRadius: 999,
            background: "linear-gradient(180deg, #FB923C 0%, #EA580C 100%)",
            border: "3px solid #FFFFFF",
            boxShadow: "0 4px 0 #9A3412",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <CloseIcon size={18} color="#FFFFFF" />
        </motion.button>
      </div>

      {/* Frosted Glass Settings + Parental Gate Card */}
      <div
        style={{
          flex: 1,
          margin: "12px 0",
          padding: 16,
          borderRadius: 30,
          backgroundColor: "rgba(255, 255, 255, 0.78)",
          backdropFilter: "blur(10px)",
          border: "3px solid #FFFFFF",
          boxShadow: "0 10px 28px rgba(154, 52, 18, 0.18)",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          gap: 12,
        }}
      >
        {/* Instant Sugar-Block Jelly Audio Toggles */}
        <div style={{ display: "flex", gap: 10 }}>
          <motion.button
            whileTap={{ scale: 0.94 }}
            onPointerDown={() => {
              unlockAudio();
              playSquishPop();
              void impactLight();
              onToggleMusic();
            }}
            style={{
              flex: 1,
              padding: "8px 10px",
              borderRadius: 20,
              backgroundColor: "rgba(255,255,255,0.78)",
              border: "2px solid #FFFFFF",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <MusicNoteIcon size={17} color="#EA580C" />
              <span style={{ fontFamily: "var(--font-display)", fontWeight: 900, fontSize: 13, color: "#7C2D12" }}>
                Musik
              </span>
            </div>
            <div
              style={{
                width: 50,
                height: 26,
                padding: 2,
                borderRadius: 999,
                backgroundColor: musicEnabled ? "#FB923C" : "#CBD5E1",
                border: "2px solid #FFFFFF",
                display: "flex",
                justifyContent: musicEnabled ? "flex-start" : "flex-end",
                alignItems: "center",
              }}
            >
              <div
                style={{
                  width: 26,
                  height: 18,
                  borderRadius: 999,
                  backgroundColor: musicEnabled ? "#22C55E" : "#94A3B8",
                  fontFamily: "var(--font-display)",
                  fontWeight: 900,
                  fontSize: 10,
                  color: "#FFFFFF",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {musicEnabled ? "On" : "Off"}
              </div>
            </div>
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.94 }}
            onPointerDown={() => {
              unlockAudio();
              playSquishPop();
              void impactLight();
              onToggleVoice();
            }}
            style={{
              flex: 1,
              padding: "8px 10px",
              borderRadius: 20,
              backgroundColor: "rgba(255,255,255,0.78)",
              border: "2px solid #FFFFFF",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <SoundOnIcon size={17} color="#EA580C" />
              <span style={{ fontFamily: "var(--font-display)", fontWeight: 900, fontSize: 13, color: "#7C2D12" }}>
                Suara
              </span>
            </div>
            <div
              style={{
                width: 50,
                height: 26,
                padding: 2,
                borderRadius: 999,
                backgroundColor: voiceEnabled ? "#FB923C" : "#CBD5E1",
                border: "2px solid #FFFFFF",
                display: "flex",
                justifyContent: voiceEnabled ? "flex-start" : "flex-end",
                alignItems: "center",
              }}
            >
              <div
                style={{
                  width: 26,
                  height: 18,
                  borderRadius: 999,
                  backgroundColor: voiceEnabled ? "#22C55E" : "#94A3B8",
                  fontFamily: "var(--font-display)",
                  fontWeight: 900,
                  fontSize: 10,
                  color: "#FFFFFF",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {voiceEnabled ? "On" : "Off"}
              </div>
            </div>
          </motion.button>
        </div>

        {/* Gerbang Orang Tua Sub-Card */}
        <div
          style={{
            flex: 1,
            padding: 12,
            borderRadius: 22,
            backgroundColor: "rgba(255, 251, 235, 0.9)",
            border: "2px solid #FDBA74",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            gap: 8,
          }}
        >
          <div style={{ fontFamily: "var(--font-parent)", fontWeight: 700, fontSize: 12, color: "#7C2D12", textAlign: "center" }}>
            Area Orang Tua · Ketuk angka berikut:
          </div>

          <div
            style={{
              padding: "8px 14px",
              borderRadius: 999,
              backgroundColor: "#FFFFFF",
              border: "2px solid #FDBA74",
              textAlign: "center",
            }}
          >
            <span className="titan-clean" style={{ fontSize: 17, color: "#EA580C" }}>
              {challengeWords}
            </span>
          </div>

          <motion.div
            animate={shake ? { x: [-9, 9, -6, 6, 0] } : { x: 0 }}
            style={{ display: "flex", justifyContent: "center", gap: 10 }}
          >
            {[0, 1, 2].map((dotIdx) => {
              const filled = entered[dotIdx] !== undefined;
              return (
                <div
                  key={dotIdx}
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: 999,
                    backgroundColor: filled ? "#22C55E" : "#FED7AA",
                    border: "2px solid #FFFFFF",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontFamily: "var(--font-display)",
                    fontWeight: 900,
                    fontSize: 13,
                    color: "#FFFFFF",
                  }}
                >
                  {filled ? entered[dotIdx] : ""}
                </div>
              );
            })}
          </motion.div>

          {/* Compact Glossy Keypad */}
          {[
            [1, 2, 3],
            [4, 5, 6],
            [7, 8, 9],
          ].map((row, rIdx) => (
            <div key={rIdx} style={{ display: "flex", gap: 8 }}>
              {row.map((num) => (
                <motion.button
                  key={num}
                  whileTap={{ scale: 0.9, y: 2 }}
                  onPointerDown={() => handleDigit(num)}
                  style={{
                    flex: 1,
                    height: 44,
                    borderRadius: 14,
                    backgroundColor: "#FFFFFF",
                    border: "2px solid #FED7AA",
                    boxShadow: "0 3px 0 #FDBA74",
                    fontFamily: "var(--font-display)",
                    fontWeight: 900,
                    fontSize: 18,
                    color: "#7C2D12",
                  }}
                >
                  {num}
                </motion.button>
              ))}
            </div>
          ))}

          <div style={{ display: "flex", gap: 8 }}>
            <motion.button
              whileTap={{ scale: 0.9, y: 2 }}
              onPointerDown={handleBackspace}
              style={{
                flex: 1,
                height: 44,
                borderRadius: 14,
                backgroundColor: "#FFEDD5",
                border: "2px solid #FDBA74",
                boxShadow: "0 3px 0 #FB923C",
                fontFamily: "var(--font-display)",
                fontWeight: 800,
                fontSize: 13,
                color: "#9A3412",
              }}
            >
              Hapus
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.9, y: 2 }}
              onPointerDown={() => handleDigit(0)}
              style={{
                flex: 1,
                height: 44,
                borderRadius: 14,
                backgroundColor: "#FFFFFF",
                border: "2px solid #FED7AA",
                boxShadow: "0 3px 0 #FDBA74",
                fontFamily: "var(--font-display)",
                fontWeight: 900,
                fontSize: 18,
                color: "#7C2D12",
              }}
            >
              0
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.9, y: 2 }}
              onPointerDown={() => checkUnlock(entered)}
              style={{
                flex: 1,
                height: 44,
                borderRadius: 14,
                backgroundColor: entered.length === 3 ? "#DCFCE7" : "#FFEDD5",
                border: entered.length === 3 ? "2px solid #22C55E" : "2px solid #FDBA74",
                boxShadow: entered.length === 3 ? "0 3px 0 #16A34A" : "0 3px 0 #FB923C",
                fontFamily: "var(--font-display)",
                fontWeight: 900,
                fontSize: 13,
                color: entered.length === 3 ? "#15803D" : "#9A3412",
              }}
            >
              Buka
            </motion.button>
          </div>
        </div>

        <div
          style={{
            padding: "6px 10px",
            borderRadius: 999,
            backgroundColor: "rgba(255,255,255,0.75)",
            textAlign: "center",
            fontFamily: "var(--font-parent)",
            fontWeight: 600,
            fontSize: 11,
            color: "#9A3412",
          }}
        >
          Mode Promo Gratis · Iklan Ramah Anak (Maks 1x/sesi)
        </div>
      </div>

      {/* Bottom Home + LANJUT MAIN Sugar-Block Row */}
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <motion.button
          whileTap={{ scale: 0.9, y: 3 }}
          aria-label="Beranda"
          onPointerDown={() => {
            unlockAudio();
            playSquishPop();
            void impactLight();
            onGoHome();
          }}
          style={{
            position: "relative",
            width: 58,
            height: 58,
            borderRadius: 999,
            background: "linear-gradient(180deg, #4ADE80 0%, #16A34A 100%)",
            border: "4px solid #FFFFFF",
            boxShadow: "0 6px 0 #15803D",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            overflow: "hidden",
            flexShrink: 0,
          }}
        >
          <GlossBar insetX={10} top={4} height={9} opacity={0.42} />
          <svg width="24" height="24" viewBox="0 0 24 24" fill="white" style={{ position: "relative" }}>
            <path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5z" />
          </svg>
        </motion.button>

        <motion.button
          whileTap={{ scale: 0.92, y: 4 }}
          onPointerDown={() => {
            unlockAudio();
            playSquishPop();
            void impactLight();
            onCancel();
          }}
          style={{
            position: "relative",
            flex: 1,
            height: 58,
            borderRadius: 999,
            background: "linear-gradient(180deg, #4ADE80 0%, #16A34A 100%)",
            border: "4px solid #FFFFFF",
            boxShadow: "0 6px 0 #15803D",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            overflow: "hidden",
          }}
        >
          <GlossBar insetX={18} top={4} height={10} opacity={0.45} />
          <span className="titan-clean" style={{ fontSize: 20, color: "#FFFFFF", textShadow: "0 3px 0 #15803D", position: "relative" }}>
            LANJUT MAIN
          </span>
        </motion.button>
      </div>
    </div>
  );
};
