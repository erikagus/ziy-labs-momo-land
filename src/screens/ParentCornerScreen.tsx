import React from "react";
import { motion } from "framer-motion";
import {
  CloseIcon,
  CloudOffIcon,
  CrownIcon,
  GiftIcon,
  MusicNoteIcon,
  ShieldCheckIcon,
  SoundOnIcon,
} from "../components/Icons";
import { impactLight } from "../utils/haptics";

interface ParentCornerScreenProps {
  musicEnabled: boolean;
  voiceEnabled: boolean;
  onToggleMusic: () => void;
  onToggleVoice: () => void;
  onClose: () => void;
}

export const ParentCornerScreen: React.FC<ParentCornerScreenProps> = ({
  musicEnabled,
  voiceEnabled,
  onToggleMusic,
  onToggleVoice,
  onClose,
}) => {
  const renderToggle = (enabled: boolean) => (
    <div
      style={{
        width: 46,
        height: 26,
        borderRadius: 999,
        backgroundColor: enabled ? "#4ADE80" : "#CBD5E1",
        padding: 3,
        display: "flex",
        alignItems: "center",
        justifyContent: enabled ? "flex-end" : "flex-start",
        flexShrink: 0,
        transition: "background-color 0.2s ease",
      }}
    >
      <div
        style={{
          width: 20,
          height: 20,
          borderRadius: 999,
          backgroundColor: "#FFFFFF",
          boxShadow: "0 1px 3px rgba(18, 21, 31, 0.22)",
        }}
      />
    </div>
  );

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        backgroundColor: "#FFFDF8",
        display: "flex",
        flexDirection: "column",
        overflowY: "auto",
      }}
    >
      <div
        style={{
          position: "relative",
          width: "100%",
          height: 184,
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          flexShrink: 0,
        }}
      >
        <img
          src="./assets/art/bg-level-map.png"
          alt="Latar Padang Rumput"
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "center top",
          }}
        />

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
          <div
            style={{
              padding: "6px 12px",
              borderRadius: 999,
              backgroundColor: "rgba(255, 255, 255, 0.9)",
              fontFamily: "var(--font-parent)",
              fontSize: 12,
              fontWeight: 700,
              color: "#15803D",
            }}
          >
            Promo Gratis Terbuka
          </div>

          <motion.button
            whileTap={{ scale: 0.9 }}
            aria-label="Kembali ke Permainan"
            onPointerDown={() => {
              void impactLight();
              onClose();
            }}
            style={{
              width: 38,
              height: 38,
              borderRadius: 999,
              backgroundColor: "rgba(255, 255, 255, 0.92)",
              boxShadow: "0 2px 8px rgba(18, 21, 31, 0.14)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <CloseIcon size={16} color="#12151F" />
          </motion.button>
        </div>

        <div
          style={{
            position: "relative",
            zIndex: 3,
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "center",
            gap: 8,
            paddingBottom: 10,
          }}
        >
          <img src="./assets/art/koko-island-main.png" alt="Koko" style={{ width: 64, height: 64, objectFit: "contain" }} />
          <img src="./assets/art/momo-island-belajar.png" alt="Momo" style={{ width: 92, height: 92, objectFit: "contain" }} />
          <img src="./assets/art/lulu-island-mewarnai.png" alt="Lulu" style={{ width: 64, height: 64, objectFit: "contain" }} />
        </div>
      </div>

      <div
        style={{
          padding: "18px 20px 26px",
          display: "flex",
          flexDirection: "column",
          gap: 14,
          flex: 1,
        }}
      >
        <div
          style={{
            fontFamily: "var(--font-parent)",
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: "0.08em",
            color: "#64748B",
          }}
        >
          AREA ORANG TUA · PENGATURAN
        </div>

        <div
          style={{
            backgroundColor: "#FFFFFF",
            border: "1.5px solid #E2E8F0",
            borderRadius: 16,
            padding: "10px 14px",
            display: "flex",
            flexDirection: "column",
            gap: 10,
          }}
        >
          <button
            onPointerDown={() => {
              void impactLight();
              onToggleMusic();
            }}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              width: "100%",
              textAlign: "left",
            }}
          >
            <div
              style={{
                width: 30,
                height: 30,
                borderRadius: 8,
                backgroundColor: "#EFF8FF",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <MusicNoteIcon size={16} color="#35B7FF" />
            </div>
            <span style={{ fontFamily: "var(--font-parent)", fontSize: 13, fontWeight: 600, color: "#12151F", flex: 1 }}>
              Musik &amp; Nada Lembut
            </span>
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
              gap: 10,
              width: "100%",
              textAlign: "left",
            }}
          >
            <div
              style={{
                width: 30,
                height: 30,
                borderRadius: 8,
                backgroundColor: "#ECFDF5",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <SoundOnIcon size={16} color="#22C55E" />
            </div>
            <span style={{ fontFamily: "var(--font-parent)", fontSize: 13, fontWeight: 600, color: "#12151F", flex: 1 }}>
              Suara Panduan (Bahasa Indonesia)
            </span>
            {renderToggle(voiceEnabled)}
          </button>
        </div>

        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {["Logika Visual", "Memori & Warna", "Motorik Drag & Tap"].map((pill) => (
            <div
              key={pill}
              style={{
                backgroundColor: "#F1F5F9",
                color: "#334155",
                fontFamily: "var(--font-parent)",
                fontSize: 11,
                fontWeight: 600,
                padding: "5px 10px",
                borderRadius: 999,
              }}
            >
              {pill}
            </div>
          ))}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 3, paddingTop: 2 }}>
          <h2
            style={{
              margin: 0,
              fontFamily: "var(--font-display)",
              fontSize: 22,
              fontWeight: 700,
              color: "#12151F",
              lineHeight: "26px",
            }}
          >
            Promo Pengenalan — 100% Gratis!
          </h2>
          <p
            style={{
              margin: 0,
              fontFamily: "var(--font-parent)",
              fontSize: 13,
              color: "#475569",
              lineHeight: "18px",
            }}
          >
            Seluruh game belajar &amp; mewarnai terbuka gratis untuk si kecil.
          </p>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: 10,
                backgroundColor: "#FEF9C3",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <CrownIcon size={18} color="#CA8A04" />
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 1 }}>
              <span style={{ fontFamily: "var(--font-parent)", fontSize: 13, fontWeight: 700 }}>
                7 Aktivitas Belajar &amp; Peta Level 1–10
              </span>
              <span style={{ fontFamily: "var(--font-parent)", fontSize: 11, color: "#64748B" }}>
                Tebak Gambar, Rumah Hewan, Cocok Kartu, Cari Beda, Berhitung, Roket &amp; Mewarnai
              </span>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: 10,
                backgroundColor: "#E8FAEF",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <ShieldCheckIcon size={18} color="#16A34A" />
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 1 }}>
              <span style={{ fontFamily: "var(--font-parent)", fontSize: 13, fontWeight: 700 }}>
                Iklan Ramah Anak (Maks. 1×/Sesi)
              </span>
              <span style={{ fontFamily: "var(--font-parent)", fontSize: 11, color: "#64748B" }}>
                Rating G khusus keluarga, hanya muncul 1× saat jeda aman
              </span>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: 10,
                backgroundColor: "#E6F6FF",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <CloudOffIcon size={18} color="#0284C7" />
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 1 }}>
              <span style={{ fontFamily: "var(--font-parent)", fontSize: 13, fontWeight: 700 }}>
                100% Main Offline &amp; 0% Pelacakan
              </span>
              <span style={{ fontFamily: "var(--font-parent)", fontSize: 11, color: "#64748B" }}>
                Tanpa login, tanpa koleksi data pribadi anak
              </span>
            </div>
          </div>
        </div>

        <div
          style={{
            backgroundColor: "#FFF9DB",
            border: "1.5px solid #FACC15",
            borderRadius: 16,
            padding: "12px 14px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 10,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <GiftIcon size={20} color="#FF5D73" />
            <div style={{ display: "flex", flexDirection: "column", gap: 1 }}>
              <span style={{ fontFamily: "var(--font-parent)", fontSize: 13, fontWeight: 700 }}>
                Status Akses: Penuh (Gratis)
              </span>
              <span style={{ fontFamily: "var(--font-parent)", fontSize: 11, color: "#64748B" }}>
                Terima kasih sudah mendukung Ziy Labs
              </span>
            </div>
          </div>
        </div>

        <motion.button
          whileTap={{ scale: 0.96 }}
          onPointerDown={() => {
            void impactLight();
            onClose();
          }}
          style={{
            height: 50,
            borderRadius: 999,
            backgroundColor: "#35B7FF",
            boxShadow: "0 4px 0 #0284C7",
            fontFamily: "var(--font-display)",
            fontSize: 17,
            fontWeight: 700,
            color: "#FFFFFF",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          Kembali ke Pulau Momo
        </motion.button>

        <div
          style={{
            textAlign: "center",
            fontFamily: "var(--font-parent)",
            fontSize: 11,
            fontWeight: 500,
            color: "#64748B",
          }}
        >
          Ziy Labs · Momo Land Promo Edition
        </div>
      </div>
    </div>
  );
};
