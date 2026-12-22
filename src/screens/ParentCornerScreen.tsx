import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  BackIcon,
  CloseIcon,
  CloudOffIcon,
  CrownIcon,
  GiftIcon,
  MusicNoteIcon,
  ReplayIcon,
  ShieldCheckIcon,
  SoundOnIcon,
  StarIcon,
} from "../components/Icons";
import { GlossBar } from "../components/JuiceEffects";
import { ZiyLogo } from "../components/ZiyLogo";
import { impactLight, impactMedium } from "../utils/haptics";
import { computeChildProgressSummary } from "../utils/stickers";

interface ParentCornerScreenProps {
  stars: number;
  completedLevels: number[];
  unlockedStickers: string[];
  musicEnabled: boolean;
  voiceEnabled: boolean;
  onToggleMusic: () => void;
  onToggleVoice: () => void;
  onResetProgress: () => void;
  onClose: () => void;
}

export const ParentCornerScreen: React.FC<ParentCornerScreenProps> = ({
  stars,
  completedLevels,
  unlockedStickers,
  musicEnabled,
  voiceEnabled,
  onToggleMusic,
  onToggleVoice,
  onResetProgress,
  onClose,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  const summary = computeChildProgressSummary({
    stars,
    completedLevels,
    unlockedStickers,
  });

  useEffect(() => {
    if (!confirmReset) return;
    const timer = window.setTimeout(() => setConfirmReset(false), 4000);
    return () => window.clearTimeout(timer);
  }, [confirmReset]);

  const handleResetTap = () => {
    void impactMedium();
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    setConfirmReset(false);
    onResetProgress();
  };

  const renderToggle = (enabled: boolean) => (
    <div
      style={{
        width: 48,
        height: 28,
        borderRadius: 999,
        backgroundColor: enabled ? "#22C55E" : "#CBD5E1",
        padding: 3,
        display: "flex",
        alignItems: "center",
        justifyContent: enabled ? "flex-end" : "flex-start",
        flexShrink: 0,
        boxShadow: "inset 0 1px 3px rgba(15, 23, 42, 0.16)",
        transition: "background-color 0.2s ease",
      }}
    >
      <motion.div
        layout
        transition={{ type: "spring", stiffness: 520, damping: 32 }}
        style={{
          width: 22,
          height: 22,
          borderRadius: 999,
          backgroundColor: "#FFFFFF",
          boxShadow: "0 2px 4px rgba(15, 23, 42, 0.22)",
        }}
      />
    </div>
  );

  return (
    <div
      className="hide-scrollbar"
      style={{
        width: "100%",
        height: "100%",
        background: "linear-gradient(180deg, #F8FAFC 0%, #FFFBEB 100%)",
        display: "flex",
        flexDirection: "column",
        overflowY: "auto",
      }}
    >
      {/* 1. Curved Sky-to-Meadow Studio Hero Header (Full Mascot Headroom, 0 Chopped Heads) */}
      <div
        style={{
          position: "relative",
          width: "100%",
          height: 214,
          borderBottomLeftRadius: 32,
          borderBottomRightRadius: 32,
          background: "linear-gradient(180deg, #0EA5E9 0%, #38BDF8 58%, #BAE6FD 100%)",
          boxShadow: "0 8px 24px rgba(14, 165, 233, 0.18)",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          flexShrink: 0,
        }}
      >
        {/* Soft Decorative Meadow Hill Curve at Bottom */}
        <svg
          viewBox="0 0 390 64"
          preserveAspectRatio="none"
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            width: "100%",
            height: 64,
            pointerEvents: "none",
          }}
        >
          <path d="M0 32 Q98 4 196 28 T390 22 L390 64 L0 64 Z" fill="#86EFAC" opacity="0.65" />
          <path d="M0 40 Q110 14 210 36 T390 32 L390 64 L0 64 Z" fill="#4ADE80" />
        </svg>

        {/* Soft Fluffy Clouds */}
        <div
          style={{
            position: "absolute",
            top: 52,
            left: -18,
            width: 86,
            height: 28,
            borderRadius: 999,
            backgroundColor: "rgba(255, 255, 255, 0.42)",
            pointerEvents: "none",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: 44,
            right: -12,
            width: 96,
            height: 30,
            borderRadius: 999,
            backgroundColor: "rgba(255, 255, 255, 0.36)",
            pointerEvents: "none",
          }}
        />

        {/* Top Navigation Row */}
        <div
          style={{
            position: "relative",
            zIndex: 3,
            padding: "16px 18px 0",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <motion.button
            whileTap={{ scale: 0.9 }}
            aria-label="Kembali"
            onPointerDown={() => {
              void impactLight();
              onClose();
            }}
            style={{
              width: 38,
              height: 38,
              borderRadius: 999,
              backgroundColor: "rgba(255, 255, 255, 0.94)",
              boxShadow: "0 3px 10px rgba(15, 23, 42, 0.14)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <BackIcon size={20} color="#0F172A" />
          </motion.button>

          <div
            style={{
              padding: "6px 14px",
              borderRadius: 999,
              backgroundColor: "rgba(255, 255, 255, 0.92)",
              boxShadow: "0 2px 8px rgba(15, 23, 42, 0.1)",
              fontFamily: "var(--font-parent)",
              fontSize: 12,
              fontWeight: 800,
              letterSpacing: "0.05em",
              color: "#0C4A6E",
            }}
          >
            AREA ORANG TUA
          </div>

          <motion.button
            whileTap={{ scale: 0.9 }}
            aria-label="Tutup Area Orang Tua"
            onPointerDown={() => {
              void impactLight();
              onClose();
            }}
            style={{
              width: 38,
              height: 38,
              borderRadius: 999,
              backgroundColor: "rgba(255, 255, 255, 0.94)",
              boxShadow: "0 3px 10px rgba(15, 23, 42, 0.14)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <CloseIcon size={16} color="#0F172A" />
          </motion.button>
        </div>

        {/* Full-Height 4-Mascot Welcome Stage */}
        <div
          style={{
            position: "relative",
            zIndex: 3,
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "center",
            gap: 8,
            paddingBottom: 14,
          }}
        >
          <img
            src="./assets/art/koko-island-main.png"
            alt="Koko"
            style={{
              width: 62,
              height: 62,
              objectFit: "contain",
              filter: "drop-shadow(0 6px 8px rgba(15, 23, 42, 0.18))",
            }}
          />
          <img
            src="./assets/art/momo-island-belajar.png"
            alt="Momo"
            style={{
              width: 86,
              height: 86,
              objectFit: "contain",
              filter: "drop-shadow(0 6px 8px rgba(15, 23, 42, 0.22))",
            }}
          />
          <img
            src="./assets/art/piko-island-tebak.png"
            alt="Piko"
            style={{
              width: 66,
              height: 66,
              objectFit: "contain",
              filter: "drop-shadow(0 6px 8px rgba(15, 23, 42, 0.18))",
            }}
          />
          <img
            src="./assets/art/lulu-island-mewarnai.png"
            alt="Lulu"
            style={{
              width: 62,
              height: 62,
              objectFit: "contain",
              filter: "drop-shadow(0 6px 8px rgba(15, 23, 42, 0.18))",
            }}
          />
        </div>
      </div>

      {/* Main Content Cards */}
      <div
        style={{
          padding: "16px 18px 28px",
          display: "flex",
          flexDirection: "column",
          gap: 14,
          flex: 1,
        }}
      >
        {/* 2. Card 1 — Ringkasan Belajar Si Kecil (Child Progress Dashboard) */}
        <div
          style={{
            backgroundColor: "#FFFFFF",
            border: "1.5px solid #E2E8F0",
            borderRadius: 22,
            padding: 16,
            boxShadow: "0 6px 20px rgba(15, 23, 42, 0.05)",
            display: "flex",
            flexDirection: "column",
            gap: 12,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
            <span
              style={{
                fontFamily: "var(--font-parent)",
                fontSize: 15,
                fontWeight: 800,
                color: "#0F172A",
              }}
            >
              Perkembangan Si Kecil
            </span>
            <span
              style={{
                padding: "4px 10px",
                borderRadius: 999,
                backgroundColor: summary.isGrandChampion ? "#FEF3C7" : "#EFF6FF",
                border: summary.isGrandChampion ? "1.5px solid #FACC15" : "1.5px solid #BFDBFE",
                fontFamily: "var(--font-parent)",
                fontSize: 11,
                fontWeight: 800,
                color: summary.isGrandChampion ? "#92400E" : "#1D4ED8",
              }}
            >
              {summary.isGrandChampion
                ? "👑 Juara Momo"
                : `Level ${summary.completedCount}/${summary.totalLevels}`}
            </span>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
            <div
              style={{
                borderRadius: 16,
                backgroundColor: "#FEF9C3",
                padding: "10px 8px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 2,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                <StarIcon size={16} color="#D97706" />
                <span style={{ fontFamily: "var(--font-display)", fontSize: 18, fontWeight: 900, color: "#78350F" }}>
                  {stars}
                </span>
              </div>
              <span style={{ fontFamily: "var(--font-parent)", fontSize: 11, fontWeight: 700, color: "#92400E" }}>
                Bintang
              </span>
            </div>

            <div
              style={{
                borderRadius: 16,
                backgroundColor: "#ECFDF5",
                padding: "10px 8px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 2,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                <CrownIcon size={16} color="#15803D" />
                <span style={{ fontFamily: "var(--font-display)", fontSize: 18, fontWeight: 900, color: "#14532D" }}>
                  {summary.completedCount}/{summary.totalLevels}
                </span>
              </div>
              <span style={{ fontFamily: "var(--font-parent)", fontSize: 11, fontWeight: 700, color: "#166534" }}>
                Level
              </span>
            </div>

            <div
              style={{
                borderRadius: 16,
                backgroundColor: "#F5F3FF",
                padding: "10px 8px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 2,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                <GiftIcon size={16} color="#7C3AED" />
                <span style={{ fontFamily: "var(--font-display)", fontSize: 18, fontWeight: 900, color: "#4C1D95" }}>
                  {summary.stickerCount}/{summary.totalStickers}
                </span>
              </div>
              <span style={{ fontFamily: "var(--font-parent)", fontSize: 11, fontWeight: 700, color: "#5B21B6" }}>
                Stiker
              </span>
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontFamily: "var(--font-parent)", fontSize: 12, fontWeight: 700, color: "#475569" }}>
                Progres Petualangan
              </span>
              <span style={{ fontFamily: "var(--font-parent)", fontSize: 12, fontWeight: 800, color: "#15803D" }}>
                {summary.completionPercent}%
              </span>
            </div>
            <div
              style={{
                width: "100%",
                height: 10,
                borderRadius: 999,
                backgroundColor: "#E2E8F0",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${summary.completionPercent}%`,
                  height: "100%",
                  borderRadius: 999,
                  background: "linear-gradient(90deg, #22C55E 0%, #10B981 100%)",
                  transition: "width 0.35s ease",
                }}
              />
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <span style={{ fontFamily: "var(--font-parent)", fontSize: 11, fontWeight: 700, color: "#64748B" }}>
              Kemampuan yang Dilatih
            </span>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {[
                { label: "Logika Visual", bg: "#EFF6FF", fg: "#1E40AF" },
                { label: "Berhitung", bg: "#FEF3C7", fg: "#92400E" },
                { label: "Memori & Warna", bg: "#FCE7F3", fg: "#9D174D" },
                { label: "Motorik Halus", bg: "#ECFDF5", fg: "#065F46" },
              ].map((pill) => (
                <span
                  key={pill.label}
                  style={{
                    backgroundColor: pill.bg,
                    color: pill.fg,
                    fontFamily: "var(--font-parent)",
                    fontSize: 11,
                    fontWeight: 700,
                    padding: "4px 10px",
                    borderRadius: 999,
                  }}
                >
                  {pill.label}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* 3. Card 2 — Pengaturan Suara & Musik */}
        <div
          style={{
            backgroundColor: "#FFFFFF",
            border: "1.5px solid #E2E8F0",
            borderRadius: 22,
            padding: "13px 16px",
            boxShadow: "0 6px 20px rgba(15, 23, 42, 0.05)",
            display: "flex",
            flexDirection: "column",
            gap: 10,
          }}
        >
          <span
            style={{
              fontFamily: "var(--font-parent)",
              fontSize: 11,
              fontWeight: 800,
              letterSpacing: "0.06em",
              color: "#64748B",
            }}
          >
            PENGATURAN AUDIO
          </span>

          <button
            onPointerDown={() => {
              void impactLight();
              onToggleMusic();
            }}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 11,
              width: "100%",
              textAlign: "left",
            }}
          >
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 11,
                backgroundColor: "#EFF8FF",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <MusicNoteIcon size={18} color="#0284C7" />
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 1, flex: 1 }}>
              <span style={{ fontFamily: "var(--font-parent)", fontSize: 13.5, fontWeight: 700, color: "#0F172A" }}>
                Musik Latar Ceria
              </span>
              <span style={{ fontFamily: "var(--font-parent)", fontSize: 11, color: "#64748B" }}>
                {musicEnabled ? "BGM Pulau & Angkasa · Aktif" : "Musik latar dimatikan"}
              </span>
            </div>
            {renderToggle(musicEnabled)}
          </button>

          <div style={{ height: 1, backgroundColor: "#F1F5F9", width: "100%" }} />

          <button
            onPointerDown={() => {
              void impactLight();
              onToggleVoice();
            }}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 11,
              width: "100%",
              textAlign: "left",
            }}
          >
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 11,
                backgroundColor: "#ECFDF5",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <SoundOnIcon size={18} color="#16A34A" />
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 1, flex: 1 }}>
              <span style={{ fontFamily: "var(--font-parent)", fontSize: 13.5, fontWeight: 700, color: "#0F172A" }}>
                Suara Panduan (Indonesia)
              </span>
              <span style={{ fontFamily: "var(--font-parent)", fontSize: 11, color: "#64748B" }}>
                {voiceEnabled ? "Suara alami ramah anak · Aktif" : "Suara panduan dimatikan"}
              </span>
            </div>
            {renderToggle(voiceEnabled)}
          </button>
        </div>

        {/* 4. Card 3 — Unified Promo Gratis & Keamanan Anak */}
        <div
          style={{
            backgroundColor: "#FFFFFF",
            border: "1.5px solid #FDE68A",
            borderRadius: 22,
            overflow: "hidden",
            boxShadow: "0 6px 20px rgba(15, 23, 42, 0.05)",
          }}
        >
          <div
            style={{
              background: "linear-gradient(135deg, #FEF3C7 0%, #FDE68A 100%)",
              padding: "13px 16px",
              display: "flex",
              alignItems: "center",
              gap: 11,
            }}
          >
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: 12,
                backgroundColor: "rgba(255, 255, 255, 0.85)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <CrownIcon size={21} color="#B45309" />
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <span style={{ fontFamily: "var(--font-parent)", fontSize: 14, fontWeight: 800, color: "#78350F" }}>
                Edisi Promo · 100% Gratis Penuh
              </span>
              <span style={{ fontFamily: "var(--font-parent)", fontSize: 11.5, fontWeight: 600, color: "#92400E" }}>
                Semua 11 game, 15 level &amp; 12 stiker terbuka tanpa biaya.
              </span>
            </div>
          </div>

          <div style={{ padding: "14px 16px", display: "flex", flexDirection: "column", gap: 11 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 11 }}>
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 10,
                  backgroundColor: "#ECFDF5",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <ShieldCheckIcon size={17} color="#16A34A" />
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 1 }}>
                <span style={{ fontFamily: "var(--font-parent)", fontSize: 12.5, fontWeight: 700, color: "#0F172A" }}>
                  Iklan Ramah Anak (Maks. 1×/Sesi)
                </span>
                <span style={{ fontFamily: "var(--font-parent)", fontSize: 11, color: "#64748B" }}>
                  Rating G khusus keluarga, hanya muncul di jeda aman
                </span>
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 11 }}>
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 10,
                  backgroundColor: "#EFF6FF",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <CloudOffIcon size={17} color="#0284C7" />
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 1 }}>
                <span style={{ fontFamily: "var(--font-parent)", fontSize: 12.5, fontWeight: 700, color: "#0F172A" }}>
                  100% Offline &amp; 0% Pelacakan
                </span>
                <span style={{ fontFamily: "var(--font-parent)", fontSize: 11, color: "#64748B" }}>
                  Tanpa login, tanpa koleksi data pribadi anak
                </span>
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 11 }}>
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 10,
                  backgroundColor: "#FDF2F8",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <GiftIcon size={17} color="#DB2777" />
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 1 }}>
                <span style={{ fontFamily: "var(--font-parent)", fontSize: 12.5, fontWeight: 700, color: "#0F172A" }}>
                  Update Gratis Berkala
                </span>
                <span style={{ fontFamily: "var(--font-parent)", fontSize: 11, color: "#64748B" }}>
                  Dunia 3 (Pulau Dino) kini terbuka dengan 4 mini-game baru!
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 5. Safe 2-Step Reset Progress */}
        <motion.button
          whileTap={{ scale: 0.98 }}
          onPointerDown={handleResetTap}
          style={{
            backgroundColor: confirmReset ? "#FEF2F2" : "#FFFFFF",
            border: confirmReset ? "1.5px solid #FCA5A5" : "1.5px solid #E2E8F0",
            borderRadius: 16,
            padding: "11px 14px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            transition: "all 0.2s ease",
          }}
        >
          <ReplayIcon size={16} color={confirmReset ? "#DC2626" : "#64748B"} />
          <span
            style={{
              fontFamily: "var(--font-parent)",
              fontSize: 12.5,
              fontWeight: 700,
              color: confirmReset ? "#DC2626" : "#475569",
            }}
          >
            {confirmReset
              ? "Ketuk sekali lagi untuk reset progres anak"
              : "Reset Progres Bermain (Mulai Ulang dari Level 1)"}
          </span>
        </motion.button>

        {/* 6. Glossy Primary CTA & Studio Footer */}
        <motion.button
          whileTap={{ scale: 0.96, y: 3 }}
          onPointerDown={() => {
            void impactLight();
            onClose();
          }}
          style={{
            position: "relative",
            height: 54,
            borderRadius: 999,
            background: "linear-gradient(180deg, #38BDF8 0%, #0284C7 100%)",
            border: "3px solid #FFFFFF",
            boxShadow: "0 5px 0 #0369A1, 0 10px 20px rgba(2, 132, 199, 0.22)",
            fontFamily: "var(--font-display)",
            fontSize: 18,
            fontWeight: 800,
            color: "#FFFFFF",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            overflow: "hidden",
          }}
        >
          <GlossBar insetX={20} top={4} height={9} opacity={0.42} />
          <span style={{ textShadow: "0 2px 0 #0369A1" }}>Kembali ke Pulau Momo</span>
        </motion.button>

        <div
          style={{
            display: "flex",
            justifyContent: "center",
            paddingTop: 2,
          }}
        >
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 9,
              padding: "7px 14px",
              borderRadius: 999,
              backgroundColor: "#FFFFFF",
              border: "1.5px solid #E2E8F0",
              boxShadow: "0 2px 8px rgba(15, 23, 42, 0.04)",
            }}
          >
            <ZiyLogo size={28} />
            <span
              style={{
                fontFamily: "var(--font-parent)",
                fontSize: 11.5,
                fontWeight: 700,
                color: "#475569",
              }}
            >
              Ziy Labs · Momo Land v0.4.0
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
