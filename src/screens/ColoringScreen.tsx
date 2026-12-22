import React, { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { GameTopBar } from "../components/GameTopBar";
import { CheckIcon } from "../components/Icons";
import { ConfettiBurst } from "../components/JuiceEffects";
import { playCrayonSplash, playMelodyReward, playSquishPop, speakId, unlockAudio } from "../utils/audio";
import { impactLight, notifySuccess } from "../utils/haptics";

interface ColoringScreenProps {
  stars: number;
  onAddStars: (delta: number) => void;
  onBack: () => void;
  onOpenSettings: () => void;
  onComplete: () => void;
}

type TemplateId = "robot" | "rocket" | "momo" | "dino" | "castle" | "submarine";

const TEMPLATES: { id: TemplateId; label: string; src: string; voice: string }[] = [
  { id: "robot", label: "Robot", src: "./assets/art/coloring-robot.png", voice: "Ayo warnai Robot lucu!" },
  { id: "rocket", label: "Roket", src: "./assets/art/coloring-rocket.png", voice: "Ayo warnai Roket keren!" },
  { id: "momo", label: "Momo", src: "./assets/art/coloring-momo.png", voice: "Ayo warnai Momo!" },
  { id: "dino", label: "Dino", src: "./assets/art/coloring-dino.png", voice: "Ayo mewarnai bareng Lulu!" },
  { id: "castle", label: "Kastil", src: "./assets/art/coloring-castle.png", voice: "Ayo mewarnai bareng Lulu!" },
  { id: "submarine", label: "Kapal", src: "./assets/art/coloring-submarine.png", voice: "Ayo mewarnai bareng Lulu!" },
];

const CRAYONS = [
  { id: "merah", label: "Merah", color: "#FB7185", shade: "#E11D48", rgb: [251, 113, 133] as [number, number, number] },
  { id: "biru-muda", label: "Biru Muda", color: "#38BDF8", shade: "#0284C7", rgb: [56, 189, 248] as [number, number, number] },
  { id: "cokelat", label: "Cokelat", color: "#B45309", shade: "#78350F", rgb: [180, 83, 9] as [number, number, number] },
  { id: "hijau", label: "Hijau", color: "#4ADE80", shade: "#15803D", rgb: [74, 222, 128] as [number, number, number] },
  { id: "kuning", label: "Kuning", color: "#FACC15", shade: "#CA8A04", rgb: [250, 204, 21] as [number, number, number] },
  { id: "ungu", label: "Ungu", color: "#C084FC", shade: "#7E22CE", rgb: [192, 132, 252] as [number, number, number] },
  { id: "biru-tua", label: "Biru Tua", color: "#3B82F6", shade: "#1D4ED8", rgb: [59, 130, 246] as [number, number, number] },
];

const CANVAS_SIZE = 480;

export const ColoringScreen: React.FC<ColoringScreenProps> = ({
  stars,
  onAddStars,
  onBack,
  onOpenSettings,
  onComplete,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const outlineMaskRef = useRef<Uint8Array | null>(null);
  const savedSnapshotsRef = useRef<Partial<Record<TemplateId, ImageData>>>({});

  const [template, setTemplate] = useState<TemplateId>("robot");
  const [selectedCrayon, setSelectedCrayon] = useState(CRAYONS[1]);
  const [undoStack, setUndoStack] = useState<ImageData[]>([]);
  const [redoStack, setRedoStack] = useState<ImageData[]>([]);
  const [splashKey, setSplashKey] = useState(0);
  const [ready, setReady] = useState(false);

  const loadTemplateToCanvas = useCallback((tmplId: TemplateId, ignoreSaved = false) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    const meta = TEMPLATES.find((t) => t.id === tmplId) ?? TEMPLATES[0];
    setReady(false);

    const img = new Image();
    img.onload = () => {
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
      ctx.drawImage(img, 0, 0, CANVAS_SIZE, CANVAS_SIZE);

      const baseData = ctx.getImageData(0, 0, CANVAS_SIZE, CANVAS_SIZE);
      const px = baseData.data;
      const mask = new Uint8Array(CANVAS_SIZE * CANVAS_SIZE);
      for (let i = 0; i < mask.length; i++) {
        const idx = i * 4;
        if (px[idx] < 130 && px[idx + 1] < 130 && px[idx + 2] < 130) {
          mask[i] = 1;
        }
      }
      outlineMaskRef.current = mask;

      const saved = !ignoreSaved ? savedSnapshotsRef.current[tmplId] : undefined;
      if (saved) {
        ctx.putImageData(saved, 0, 0);
      }
      setUndoStack([]);
      setRedoStack([]);
      setReady(true);
    };
    img.src = meta.src;
  }, []);

  useEffect(() => {
    loadTemplateToCanvas(template);
  }, [template, loadTemplateToCanvas]);

  const handleCanvasTap = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const outlineMask = outlineMaskRef.current;
    if (!canvas || !outlineMask || !ready) return;

    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const cx = Math.floor(((e.clientX - rect.left) / rect.width) * CANVAS_SIZE);
    const cy = Math.floor(((e.clientY - rect.top) / rect.height) * CANVAS_SIZE);
    if (cx < 0 || cx >= CANVAS_SIZE || cy < 0 || cy >= CANVAS_SIZE) return;

    const startPixel = cy * CANVAS_SIZE + cx;
    if (outlineMask[startPixel] === 1) return;

    const currentImg = ctx.getImageData(0, 0, CANVAS_SIZE, CANVAS_SIZE);
    const data = currentImg.data;
    const sIdx = startPixel * 4;
    const startR = data[sIdx];
    const startG = data[sIdx + 1];
    const startB = data[sIdx + 2];
    const [fillR, fillG, fillB] = selectedCrayon.rgb;

    if (
      Math.abs(startR - fillR) < 8 &&
      Math.abs(startG - fillG) < 8 &&
      Math.abs(startB - fillB) < 8
    ) {
      unlockAudio();
      playCrayonSplash();
      return;
    }

    const beforeSnapshot = new ImageData(new Uint8ClampedArray(data), CANVAS_SIZE, CANVAS_SIZE);
    const visited = new Uint8Array(CANVAS_SIZE * CANVAS_SIZE);
    const stack = new Int32Array(CANVAS_SIZE * CANVAS_SIZE);
    let top = 0;
    stack[top++] = startPixel;
    visited[startPixel] = 1;

    const tol = 48;
    while (top > 0) {
      const p = stack[--top];
      const pi = p * 4;
      data[pi] = fillR;
      data[pi + 1] = fillG;
      data[pi + 2] = fillB;
      data[pi + 3] = 255;

      const x = p % CANVAS_SIZE;
      const y = (p / CANVAS_SIZE) | 0;

      const neighbors = [
        x > 0 ? p - 1 : -1,
        x + 1 < CANVAS_SIZE ? p + 1 : -1,
        y > 0 ? p - CANVAS_SIZE : -1,
        y + 1 < CANVAS_SIZE ? p + CANVAS_SIZE : -1,
      ];

      for (let n = 0; n < 4; n++) {
        const np = neighbors[n];
        if (np < 0 || visited[np] || outlineMask[np] === 1) continue;
        const ni = np * 4;
        if (
          Math.abs(data[ni] - startR) <= tol &&
          Math.abs(data[ni + 1] - startG) <= tol &&
          Math.abs(data[ni + 2] - startB) <= tol
        ) {
          visited[np] = 1;
          stack[top++] = np;
        }
      }
    }

    // Re-stamp crisp outline mask edges
    for (let i = 0; i < outlineMask.length; i++) {
      if (outlineMask[i] === 1) {
        const oi = i * 4;
        data[oi] = 28;
        data[oi + 1] = 37;
        data[oi + 2] = 56;
        data[oi + 3] = 255;
      }
    }

    ctx.putImageData(currentImg, 0, 0);
    savedSnapshotsRef.current[template] = currentImg;
    setUndoStack((prev) => [...prev.slice(-18), beforeSnapshot]);
    setRedoStack([]);

    unlockAudio();
    playCrayonSplash();
    void impactLight();
    setSplashKey((k) => k + 1);
  };

  const handleUndo = () => {
    const canvas = canvasRef.current;
    if (!canvas || undoStack.length === 0) return;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    unlockAudio();
    playSquishPop();
    void impactLight();

    const current = ctx.getImageData(0, 0, CANVAS_SIZE, CANVAS_SIZE);
    const prev = undoStack[undoStack.length - 1];
    ctx.putImageData(prev, 0, 0);
    savedSnapshotsRef.current[template] = prev;
    setRedoStack((r) => [...r, current]);
    setUndoStack((u) => u.slice(0, -1));
  };

  const handleRedo = () => {
    const canvas = canvasRef.current;
    if (!canvas || redoStack.length === 0) return;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    unlockAudio();
    playSquishPop();
    void impactLight();

    const current = ctx.getImageData(0, 0, CANVAS_SIZE, CANVAS_SIZE);
    const next = redoStack[redoStack.length - 1];
    ctx.putImageData(next, 0, 0);
    savedSnapshotsRef.current[template] = next;
    setUndoStack((u) => [...u, current]);
    setRedoStack((r) => r.slice(0, -1));
  };

  const handleReset = () => {
    unlockAudio();
    playSquishPop();
    void impactLight();
    delete savedSnapshotsRef.current[template];
    loadTemplateToCanvas(template, true);
  };

  const handleFinish = () => {
    unlockAudio();
    playMelodyReward();
    void notifySuccess();
    onAddStars(2);
    speakId("Wah, gambarmu cantik sekali!");
    onComplete();
  };

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        backgroundColor: "#FFFBEB",
        backgroundImage:
          'linear-gradient(180deg, rgba(255,251,235,0.68) 0%, rgba(254,243,199,0.72) 100%), url("./assets/treehouse-room-momo.jpg")',
        backgroundSize: "cover",
        backgroundPosition: "center",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        overflow: "hidden",
      }}
    >
      <ConfettiBurst triggerKey={splashKey} count={10} originY="46%" />

      <GameTopBar
        stars={stars}
        title="MEWARNAI"
        titleColor="#FFFFFF"
        titleShadow="#9F1239"
        onBack={onBack}
        onOpenSettings={onOpenSettings}
      />

      {/* Template Switcher Pill + Undo / Redo / Reset / Selesai */}
      <div
        style={{
          padding: "4px 16px 6px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 6,
        }}
      >
        <div
          className="hide-scrollbar"
          style={{
            display: "flex",
            gap: 4,
            padding: 4,
            borderRadius: 999,
            backgroundColor: "#FEF3C7",
            border: "2px solid #FDE68A",
            overflowX: "auto",
            minWidth: 0,
            flex: 1,
            WebkitOverflowScrolling: "touch",
          }}
        >
          {TEMPLATES.map((item) => {
            const active = template === item.id;
            return (
              <motion.button
                key={item.id}
                whileTap={{ scale: 0.9 }}
                onPointerDown={() => {
                  unlockAudio();
                  playSquishPop();
                  void impactLight();
                  setTemplate(item.id);
                  speakId(item.voice);
                }}
                style={{
                  padding: "6px 11px",
                  borderRadius: 999,
                  backgroundColor: active ? "#FB7185" : "transparent",
                  color: active ? "#FFFFFF" : "#92400E",
                  fontFamily: "var(--font-display)",
                  fontSize: 12,
                  fontWeight: 900,
                  whiteSpace: "nowrap",
                  flexShrink: 0,
                }}
              >
                {item.label}
              </motion.button>
            );
          })}
        </div>

        <div style={{ display: "flex", gap: 6 }}>
          <motion.button
            whileTap={{ scale: 0.88 }}
            aria-label="Urungkan"
            onPointerDown={handleUndo}
            style={{
              width: 36,
              height: 36,
              borderRadius: 999,
              backgroundColor: "#E2E8F0",
              border: "2.5px solid #FFFFFF",
              boxShadow: "0 3px 0 #94A3B8",
              opacity: undoStack.length > 0 ? 1 : 0.45,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#334155" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 14L4 9l5-5" />
              <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
            </svg>
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.88 }}
            aria-label="Ulangi"
            onPointerDown={handleRedo}
            style={{
              width: 36,
              height: 36,
              borderRadius: 999,
              backgroundColor: "#E2E8F0",
              border: "2.5px solid #FFFFFF",
              boxShadow: "0 3px 0 #94A3B8",
              opacity: redoStack.length > 0 ? 1 : 0.45,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#334155" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 14l5-5-5-5" />
              <path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13" />
            </svg>
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.88 }}
            aria-label="Bersihkan"
            onPointerDown={handleReset}
            style={{
              width: 36,
              height: 36,
              borderRadius: 999,
              backgroundColor: "#FEE2E2",
              border: "2.5px solid #FFFFFF",
              boxShadow: "0 3px 0 #F87171",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#DC2626" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 6h18" />
              <path d="M8 6V4h8v2" />
              <path d="M6 6l1 14h10l1-14" />
            </svg>
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.88 }}
            aria-label="Selesai"
            onPointerDown={handleFinish}
            style={{
              width: 38,
              height: 38,
              borderRadius: 999,
              background: "linear-gradient(180deg, #4ADE80 0%, #16A34A 100%)",
              border: "2.5px solid #FFFFFF",
              boxShadow: "0 3px 0 #15803D",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <CheckIcon size={18} color="#FFFFFF" />
          </motion.button>
        </div>
      </div>

      {/* Real Tap-to-Fill Canvas + Lulu Artist Coach */}
      <div
        style={{
          position: "relative",
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "4px 18px",
          touchAction: "none",
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: 326,
            aspectRatio: "1 / 1",
            borderRadius: 26,
            backgroundColor: "#FFFFFF",
            border: "4px solid #FFFFFF",
            boxShadow: "0 8px 0 #FDE68A, 0 14px 26px rgba(146, 64, 14, 0.14)",
            overflow: "hidden",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <canvas
            ref={canvasRef}
            width={CANVAS_SIZE}
            height={CANVAS_SIZE}
            onPointerDown={handleCanvasTap}
            style={{
              width: "100%",
              height: "100%",
              display: "block",
              cursor: "crosshair",
              touchAction: "none",
            }}
          />
        </div>

        <motion.img
          src="./assets/art/lulu-island-mewarnai.png"
          alt="Lulu Pelukis"
          animate={splashKey > 0 ? { y: [0, -14, 0], rotate: [0, -6, 6, 0] } : { y: [0, -5, 0] }}
          transition={{ duration: 0.6 }}
          style={{
            position: "absolute",
            right: 12,
            bottom: 4,
            width: 72,
            height: 72,
            objectFit: "contain",
            pointerEvents: "none",
          }}
        />
      </div>

      {/* 7 Glossy 3D Candy Crayons Dock */}
      <div
        style={{
          padding: "0 14px",
          height: 112,
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "space-between",
          gap: 6,
        }}
      >
        {CRAYONS.map((crayon) => {
          const isSelected = selectedCrayon.id === crayon.id;
          return (
            <motion.button
              key={crayon.id}
              aria-label={`Krayon ${crayon.label}`}
              onPointerDown={() => {
                unlockAudio();
                playSquishPop();
                void impactLight();
                setSelectedCrayon(crayon);
                speakId(crayon.label);
              }}
              animate={{ y: isSelected ? -16 : 6, scale: isSelected ? 1.09 : 1 }}
              transition={{ type: "spring", stiffness: 380, damping: 18 }}
              style={{
                flex: 1,
                height: 102,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "flex-end",
              }}
            >
              {/* Conical Crayon Tip */}
              <div
                style={{
                  width: 24,
                  height: 22,
                  background: `linear-gradient(90deg, ${crayon.color} 0%, ${crayon.shade} 100%)`,
                  clipPath: "polygon(34% 0%, 66% 0%, 100% 100%, 0% 100%)",
                }}
              />
              {/* Glossy Cylindrical Crayon Body */}
              <div
                style={{
                  position: "relative",
                  width: 30,
                  height: 76,
                  borderRadius: "6px 6px 8px 8px",
                  background: `linear-gradient(90deg, ${crayon.color} 0%, ${crayon.color} 60%, ${crayon.shade} 100%)`,
                  border: isSelected ? "2.5px solid #FFFFFF" : "2px solid rgba(255,255,255,0.7)",
                  boxShadow: isSelected
                    ? `0 0 0 3px ${crayon.shade}, 0 6px 12px rgba(18,21,31,0.22)`
                    : "0 3px 6px rgba(18,21,31,0.16)",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  paddingTop: 10,
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    top: 0,
                    bottom: 0,
                    left: 4,
                    width: 6,
                    background: "rgba(255,255,255,0.34)",
                    borderRadius: 999,
                  }}
                />
                <div
                  style={{
                    width: "100%",
                    height: 8,
                    backgroundColor: crayon.shade,
                  }}
                />
                <div
                  style={{
                    marginTop: 10,
                    width: 14,
                    height: 24,
                    borderRadius: 999,
                    backgroundColor: "rgba(255,255,255,0.86)",
                  }}
                />
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};
